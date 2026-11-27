import path from 'node:path'
import { promises as fs } from 'node:fs'

const MAX_FILE_BYTES = 32 * 1024 * 1024
const MAX_WRITE_BYTES = 2 * 1024 * 1024
const MAX_LIST_PAGE_SIZE = 200

export const agentProjectTools = [
  {
    type: 'function',
    function: {
      name: 'list_project_files',
      description: 'List files and subdirectories in the current project. Use path "." for the project root. Results are paginated.',
      parameters: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'Project-relative directory path, or . for the root.' },
          offset: { type: 'integer', minimum: 0, description: 'Pagination offset returned by the previous call.' },
          limit: { type: 'integer', minimum: 1, maximum: MAX_LIST_PAGE_SIZE, description: 'Number of entries to return, at most 200.' },
        },
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'read_project_file',
      description: 'Read a UTF-8 text file in the current project. Large files can be read in chunks with offset and limit.',
      parameters: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'Project-relative file path.' },
          offset: { type: 'integer', minimum: 0, description: 'Character offset, usually the nextOffset returned by the previous call.' },
          limit: { type: 'integer', minimum: 1, maximum: 30000, description: 'Number of characters to return, at most 30000.' },
        },
        required: ['path'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'write_project_file',
      description: 'Create or update a UTF-8 text file in the current project. Parent directories are created automatically. Set overwrite true to replace an existing file.',
      parameters: {
        type: 'object',
        properties: {
          path: { type: 'string', description: 'Project-relative destination file path.' },
          content: { type: 'string', description: 'Complete UTF-8 file contents.' },
          overwrite: { type: 'boolean', description: 'Must be true to replace an existing file; use false when creating a new file.' },
        },
        required: ['path', 'content', 'overwrite'],
        additionalProperties: false,
      },
    },
  },
] as const

type ToolArguments = Record<string, unknown>

function isInside(root: string, target: string) {
  const relative = path.relative(root, target)
  return relative === '' || (!relative.startsWith(`..${path.sep}`) && relative !== '..' && !path.isAbsolute(relative))
}

async function resolveProjectPath(projectFolder: string, relativePath: unknown) {
  if (typeof relativePath !== 'string' || relativePath.includes('\0') || path.isAbsolute(relativePath) || path.win32.isAbsolute(relativePath)) {
    throw new Error('路径必须是项目内的相对路径。')
  }
  const root = await fs.realpath(projectFolder)
  const target = path.resolve(root, relativePath || '.')
  if (!isInside(root, target)) throw new Error('路径必须位于当前项目目录内。')

  let existing = target
  const missing: string[] = []
  for (let searching = true; searching;) {
    try {
      await fs.lstat(existing)
      searching = false
    } catch (error) {
      if (!error || typeof error !== 'object' || !('code' in error) || error.code !== 'ENOENT') throw error
      const parent = path.dirname(existing)
      if (parent === existing) throw error
      missing.unshift(path.basename(existing))
      existing = parent
    }
  }

  const realExisting = await fs.realpath(existing)
  if (!isInside(root, realExisting)) throw new Error('符号链接不能指向项目目录以外。')
  const resolved = path.resolve(realExisting, ...missing)
  if (!isInside(root, resolved)) throw new Error('路径必须位于当前项目目录内。')
  return { root, target: resolved }
}

function integerArgument(value: unknown, fallback: number, min: number, max: number) {
  return typeof value === 'number' && Number.isInteger(value) ? Math.min(max, Math.max(min, value)) : fallback
}

export async function executeAgentProjectTool(projectFolder: string, name: string, args: ToolArguments) {
  if (name === 'list_project_files') {
    const { root, target } = await resolveProjectPath(projectFolder, args.path ?? '.')
    const stat = await fs.stat(target)
    if (!stat.isDirectory()) throw new Error('指定路径不是目录。')
    const entries = await fs.readdir(target, { withFileTypes: true })
    const offset = integerArgument(args.offset, 0, 0, entries.length)
    const limit = integerArgument(args.limit, 100, 1, MAX_LIST_PAGE_SIZE)
    const page = entries.slice(offset, offset + limit)
    const items = await Promise.all(page.map(async entry => {
      const entryPath = path.join(target, entry.name)
      const entryStat = await fs.lstat(entryPath)
      const kind = entry.isSymbolicLink() ? 'symlink' : entry.isDirectory() ? 'directory' : entry.isFile() ? 'file' : 'other'
      return { name: entry.name, path: path.relative(root, entryPath).split(path.sep).join('/'), type: kind, ...(entryStat.isFile() ? { size: entryStat.size } : {}) }
    }))
    const nextOffset = offset + items.length
    return JSON.stringify({ path: path.relative(root, target).split(path.sep).join('/') || '.', items, nextOffset: nextOffset < entries.length ? nextOffset : null })
  }

  if (name === 'read_project_file') {
    const { root, target } = await resolveProjectPath(projectFolder, args.path)
    const stat = await fs.stat(target)
    if (!stat.isFile()) throw new Error('指定路径不是文件。')
    if (stat.size > MAX_FILE_BYTES) throw new Error('文件超过 32 MiB，无法直接读取。')
    const content = await fs.readFile(target, 'utf8')
    if (content.includes('\0')) throw new Error('该文件包含二进制内容，Agent 只能读取 UTF-8 文本。')
    const offset = integerArgument(args.offset, 0, 0, content.length)
    const limit = integerArgument(args.limit, 20000, 1, 30000)
    const nextOffset = offset + limit
    return JSON.stringify({ path: path.relative(root, target).split(path.sep).join('/'), content: content.slice(offset, nextOffset), nextOffset: nextOffset < content.length ? nextOffset : null })
  }

  if (name === 'write_project_file') {
    if (typeof args.content !== 'string' || typeof args.overwrite !== 'boolean') throw new Error('写入参数无效，需要 content 和 overwrite。')
    if (Buffer.byteLength(args.content, 'utf8') > MAX_WRITE_BYTES) throw new Error('单个文件最多写入 2 MiB。')
    const { root, target } = await resolveProjectPath(projectFolder, args.path)
    if (target === root) throw new Error('不能把项目根目录作为文件。')
    const existing = await fs.stat(target).catch(error => {
      if (error && typeof error === 'object' && 'code' in error && error.code === 'ENOENT') return null
      throw error
    })
    if (existing?.isDirectory()) throw new Error('目标路径是目录。')
    if (existing && !args.overwrite) throw new Error('文件已存在；设置 overwrite 为 true 才能替换。')
    await fs.mkdir(path.dirname(target), { recursive: true })
    const parent = await fs.realpath(path.dirname(target))
    if (!isInside(root, parent)) throw new Error('写入路径不能指向项目目录以外。')
    await fs.writeFile(target, args.content, 'utf8')
    return JSON.stringify({ path: path.relative(root, target).split(path.sep).join('/'), bytes: Buffer.byteLength(args.content, 'utf8'), created: !existing })
  }

  throw new Error(`未知的项目工具：${name}`)
}
