import { test } from 'node:test'
import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { executeAgentProjectTool } from './agent-project-tools.ts'

async function makeProject() {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), 'shammaru-agent-project-'))
  return { root, cleanup: () => fs.rm(root, { recursive: true, force: true }) }
}

test('project tools create, read, update, and paginate files inside the project', async t => {
  const project = await makeProject()
  t.after(project.cleanup)

  const created = JSON.parse(await executeAgentProjectTool(project.root, 'write_project_file', { path: 'generators/edges.cpp', content: 'int main() {}\n', overwrite: false })) as { path: string; created: boolean }
  assert.deepEqual(created, { path: 'generators/edges.cpp', bytes: 14, created: true })
  await assert.rejects(executeAgentProjectTool(project.root, 'write_project_file', { path: 'generators/edges.cpp', content: 'changed', overwrite: false }), /overwrite/)
  await executeAgentProjectTool(project.root, 'write_project_file', { path: 'generators/edges.cpp', content: 'updated', overwrite: true })
  await executeAgentProjectTool(project.root, 'write_project_file', { path: 'README.md', content: '# Project\n', overwrite: false })

  const read = JSON.parse(await executeAgentProjectTool(project.root, 'read_project_file', { path: 'generators/edges.cpp' })) as { content: string }
  assert.equal(read.content, 'updated')
  const listing = JSON.parse(await executeAgentProjectTool(project.root, 'list_project_files', { path: '.', limit: 1 })) as { items: { path: string }[]; nextOffset: number | null }
  assert.equal(listing.items.length, 1)
  assert.equal(listing.nextOffset, 1)
})

test('project tools reject traversal and symlinks that escape the project', async t => {
  const project = await makeProject()
  const outside = await fs.mkdtemp(path.join(os.tmpdir(), 'shammaru-agent-outside-'))
  t.after(async () => {
    await project.cleanup()
    await fs.rm(outside, { recursive: true, force: true })
  })
  await fs.writeFile(path.join(outside, 'secret.txt'), 'secret', 'utf8')
  await assert.rejects(executeAgentProjectTool(project.root, 'read_project_file', { path: '../secret.txt' }), /项目目录内/)

  try {
    await fs.symlink(outside, path.join(project.root, 'external'), 'dir')
  } catch (error) {
    if (process.platform === 'win32') return t.skip('Creating directory symlinks is not available in this environment.')
    throw error
  }
  await assert.rejects(executeAgentProjectTool(project.root, 'read_project_file', { path: 'external/secret.txt' }), /项目目录以外/)
  await assert.rejects(executeAgentProjectTool(project.root, 'write_project_file', { path: 'external/new.txt', content: 'no', overwrite: false }), /项目目录以外/)
})
