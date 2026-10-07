import { app, BrowserWindow, dialog, ipcMain, safeStorage, shell } from 'electron'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { promises as fs } from 'node:fs'
import { execFile, spawn } from 'node:child_process'
import { promisify } from 'node:util'
import type { LocalProjectData, Project } from '../src/features/workspace/model'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// The built directory structure
//
// ├─┬─┬ dist
// │ │ └── index.html
// │ │
// │ ├─┬ dist-electron
// │ │ ├── main.js
// │ │ └── preload.mjs
// │
process.env.APP_ROOT = path.join(__dirname, '..')

// 🚧 Use ['ENV_NAME'] avoid vite:define plugin - Vite@2.x
export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, 'public') : RENDERER_DIST

let win: BrowserWindow | null
const authorizedProjectFolders = new Set<string>()
const projectWrites = new Map<string, Promise<void>>()
const projectDataPath = (folder: string) => path.join(folder, '.shammaru', 'project.json')
const recentProjectsPath = () => path.join(app.getPath('userData'), 'recent-projects.json')
const credentialsPath = () => path.join(app.getPath('userData'), 'credentials.json')
const execFileAsync = promisify(execFile)

function isLocalProjectData(value: unknown): value is LocalProjectData {
  if (!value || typeof value !== 'object') return false
  const data = value as Partial<LocalProjectData>
  const project = data.project
  const records = (items: unknown, keys: string[]) => Array.isArray(items) && items.every(item =>
    !!item && typeof item === 'object' && keys.every(key => typeof (item as Record<string, unknown>)[key] === 'string'))
  return data.schemaVersion === 1 && !!project && typeof project.id === 'string' &&
    typeof project.name === 'string' && typeof project.path === 'string' &&
    records(data.problems, ['id', 'project', 'title', 'slug', 'kind', 'format', 'code', 'sampleIn', 'sampleOut']) &&
    (data.problems as unknown[]).every(item => Array.isArray((item as Record<string, unknown>).tags) && typeof (item as Record<string, unknown>).statements === 'object') &&
    records(data.contests, ['id', 'project', 'name']) && records(data.commits, ['id', 'project', 'message', 'createdAt']) &&
    records(data.exports, ['id', 'project', 'target', 'createdAt'])
}

function isProject(value: unknown): value is Project {
  if (!value || typeof value !== 'object') return false
  const project = value as Partial<Project>
  return typeof project.id === 'string' && typeof project.name === 'string' && typeof project.path === 'string' && path.isAbsolute(project.path)
}

async function runGit(folder: string, args: string[]) {
  if (!authorizedProjectFolders.has(folder)) throw new Error('请先打开并授权此项目。')
  try { return (await execFileAsync('git', ['-C', folder, ...args], { maxBuffer: 2 * 1024 * 1024 })).stdout.trim() } catch (error) {
    const message = error && typeof error === 'object' && 'stderr' in error ? String((error as { stderr?: unknown }).stderr || '') : ''
    throw new Error(message.trim() || 'Git 操作失败。')
  }
}

function safeName(value: string) { return value.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80) || 'problem' }
async function writePackageFile(root: string, relative: string, content: string) {
  const target = path.join(root, relative)
  await fs.mkdir(path.dirname(target), { recursive: true })
  await fs.writeFile(target, content, 'utf8')
}
async function createPackage(root: string, target: string, snapshot: { project: { name: string }; problems: { title: string; slug: string; kind: string; time: number; memory: number; statements: Record<string, string>; sampleIn: string; sampleOut: string; code: string; tests?: { input: string; expected: string }[] }[] }) {
  const problems = snapshot.problems
  const yaml = (problem: typeof problems[number], id: string) => `name: ${JSON.stringify(problem.title)}\nshort-name: ${JSON.stringify(id)}\nproblem-id: ${JSON.stringify(problem.slug)}\ntime-limit: ${problem.time}ms\nmemory-limit: ${problem.memory}MB\nvalidation: ${problem.kind === '传统题' ? 'default' : 'specialized'}\n`
  if (target === 'Polygon' || target === 'Codeforces') {
    const xml = `<problem><name>${problems[0] ? problems[0].title.replace(/[<&>"']/g, '') : snapshot.project.name}</name><type>standard</type><time-limit>${problems[0]?.time ?? 1000}</time-limit><memory-limit>${problems[0]?.memory ?? 256}</memory-limit><test-count>${problems.reduce((total, problem) => total + (problem.tests?.length ?? 0), 0)}</test-count></problem>\n`
    await writePackageFile(root, 'problem.xml', xml)
    for (const [index, problem] of problems.entries()) {
      const id = String.fromCharCode(65 + index)
      await writePackageFile(root, `statements/${id}.md`, problem.statements['zh-CN'] ?? '')
      await writePackageFile(root, `solutions/${id}.cpp`, problem.code)
      await writePackageFile(root, `tests/${id}/sample.in`, `${problem.sampleIn}\n`)
      await writePackageFile(root, `tests/${id}/sample.out`, `${problem.sampleOut}\n`)
      for (const [testIndex, test] of (problem.tests ?? []).entries()) {
        await writePackageFile(root, `tests/${id}/secret/${String(testIndex + 1).padStart(4, '0')}.in`, `${test.input}\n`)
        await writePackageFile(root, `tests/${id}/secret/${String(testIndex + 1).padStart(4, '0')}.out`, `${test.expected}\n`)
      }
    }
    await writePackageFile(root, 'shammaru-export.json', JSON.stringify({ format: target, compatibility: 'Polygon-compatible directory layout; validate with the target platform before publishing.' }, null, 2) + '\n')
    return
  }
  for (const [index, problem] of problems.entries()) {
    const id = String.fromCharCode(65 + index)
    await writePackageFile(root, `${id}/problem.yaml`, yaml(problem, id))
    await writePackageFile(root, `${id}/problem_statement/problem.md`, problem.statements['zh-CN'] ?? '')
    await writePackageFile(root, `${id}/data/sample/1.in`, `${problem.sampleIn}\n`)
    await writePackageFile(root, `${id}/data/sample/1.ans`, `${problem.sampleOut}\n`)
    for (const [testIndex, test] of (problem.tests ?? []).entries()) {
      await writePackageFile(root, `${id}/data/secret/${String(testIndex + 1).padStart(4, '0')}.in`, `${test.input}\n`)
      await writePackageFile(root, `${id}/data/secret/${String(testIndex + 1).padStart(4, '0')}.ans`, `${test.expected}\n`)
    }
    await writePackageFile(root, `${id}/submissions/accepted/${safeName(problem.slug)}.cpp`, problem.code)
  }
  await writePackageFile(root, 'shammaru-export.json', JSON.stringify({ format: target, compatibility: 'DOMjudge/ICPC-style package layout; validate with the target platform before publishing.' }, null, 2) + '\n')
}

function createWindow() {
  win = new BrowserWindow({
    icon: path.join(process.env.VITE_PUBLIC, 'electron-vite.svg'),
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#0f1115',
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
    },
  })

  win.on('maximize', () => win?.webContents.send('window:maximized-changed', true))
  win.on('unmaximize', () => win?.webContents.send('window:maximized-changed', false))

  // Test active push message to Renderer-process.
  win.webContents.on('did-finish-load', () => {
    win?.webContents.send('main-process-message', (new Date).toLocaleString())
  })

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    // win.loadFile('dist/index.html')
    win.loadFile(path.join(RENDERER_DIST, 'index.html'))
  }
}

ipcMain.on('window:minimize', () => win?.minimize())
ipcMain.on('window:maximize-toggle', () => {
  if (!win) return
  if (win.isMaximized()) win.unmaximize()
  else win.maximize()
})
ipcMain.on('window:close', () => win?.close())
ipcMain.handle('window:is-maximized', () => win?.isMaximized() ?? false)
ipcMain.handle('project:open-folder', async () => {
  if (!win) return null
  const result = await dialog.showOpenDialog(win, { properties: ['openDirectory'] })
  if (result.canceled || !result.filePaths[0]) return null
  const folder = await fs.realpath(result.filePaths[0])
  const stat = await fs.stat(folder)
  if (!stat.isDirectory()) throw new Error('选择的路径不是文件夹。')
  authorizedProjectFolders.delete(folder)
  let project: LocalProjectData | null = null
  try {
    const contents = await fs.readFile(projectDataPath(folder), 'utf8')
    let parsed: unknown
    try { parsed = JSON.parse(contents) } catch { throw new Error('项目文件格式损坏。文件未被修改，请先备份并修复 .shammaru/project.json。') }
    if (!isLocalProjectData(parsed)) throw new Error('项目文件版本不受支持或内容不完整，文件未被修改。')
    project = parsed
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
  }
  authorizedProjectFolders.add(folder)
  return { path: folder, name: path.basename(folder) || folder, project }
})

ipcMain.handle('project:create-folder', async (_event, name: unknown) => {
  if (!win) return null
  if (typeof name !== 'string' || !name.trim() || name.trim() !== path.basename(name.trim()) || name.trim() === '.' || name.trim() === '..') {
    throw new Error('项目名称无效。')
  }
  const result = await dialog.showOpenDialog(win, { properties: ['openDirectory', 'createDirectory'] })
  if (result.canceled || !result.filePaths[0]) return null
  const parent = await fs.realpath(result.filePaths[0])
  const folder = path.join(parent, name.trim())
  try {
    await fs.mkdir(folder)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'EEXIST') throw new Error('目标目录已存在，请换一个项目名称。')
    throw error
  }
  const project: LocalProjectData = {
    schemaVersion: 1,
    project: { id: crypto.randomUUID(), name: name.trim(), path: folder },
    problems: [],
    contests: [],
    commits: [],
    exports: [],
  }
  authorizedProjectFolders.add(folder)
  await execFileAsync('git', ['init', '--quiet', folder]).catch(() => undefined)
  return { path: folder, name: name.trim(), project }
})

ipcMain.handle('project:recent-load', async () => {
  try {
    const parsed: unknown = JSON.parse(await fs.readFile(recentProjectsPath(), 'utf8'))
    return Array.isArray(parsed) ? parsed.filter(isProject).slice(0, 30) : []
  } catch {
    return []
  }
})

ipcMain.handle('project:recent-save', async (_event, projects: unknown) => {
  if (!Array.isArray(projects) || projects.some(item => !isProject(item))) throw new Error('最近项目索引格式无效。')
  const directory = path.dirname(recentProjectsPath())
  await fs.mkdir(directory, { recursive: true })
  const temporary = path.join(directory, `.recent-projects-${process.pid}-${Date.now()}.tmp`)
  try {
    await fs.writeFile(temporary, `${JSON.stringify(projects.slice(0, 30), null, 2)}\n`, { encoding: 'utf8', flag: 'wx' })
    await fs.rename(temporary, recentProjectsPath())
  } catch (error) {
    await fs.rm(temporary, { force: true }).catch(() => undefined)
    throw error
  }
  return true
})

ipcMain.handle('credentials:status', async () => {
  try {
    const parsed: unknown = JSON.parse(await fs.readFile(credentialsPath(), 'utf8'))
    return Boolean(parsed && typeof parsed === 'object' && typeof (parsed as { apiKey?: unknown }).apiKey === 'string' && (parsed as { apiKey: string }).apiKey)
  } catch {
    return false
  }
})

ipcMain.handle('credentials:save', async (_event, apiKey: unknown) => {
  if (typeof apiKey !== 'string') throw new Error('模型凭据格式无效。')
  if (!apiKey.trim()) {
    await fs.rm(credentialsPath(), { force: true })
    return false
  }
  if (!safeStorage.isEncryptionAvailable()) throw new Error('系统安全存储不可用，未保存凭据。')
  await fs.mkdir(path.dirname(credentialsPath()), { recursive: true })
  await fs.writeFile(credentialsPath(), `${JSON.stringify({ apiKey: safeStorage.encryptString(apiKey.trim()).toString('base64') })}\n`, { encoding: 'utf8', mode: 0o600 })
  return true
})

ipcMain.handle('model:test-connection', async (_event, endpoint: unknown, model: unknown) => {
  if (typeof endpoint !== 'string' || typeof model !== 'string' || !endpoint.trim() || !model.trim()) throw new Error('请先填写 API 地址和模型名称。')
  if (!safeStorage.isEncryptionAvailable()) throw new Error('系统安全存储不可用，无法读取凭据。')
  let encoded: string
  try {
    const parsed: unknown = JSON.parse(await fs.readFile(credentialsPath(), 'utf8'))
    encoded = parsed && typeof parsed === 'object' && typeof (parsed as { apiKey?: unknown }).apiKey === 'string' ? (parsed as { apiKey: string }).apiKey : ''
  } catch { encoded = '' }
  if (!encoded) throw new Error('请先保存模型 API Key。')
  const apiKey = safeStorage.decryptString(Buffer.from(encoded, 'base64'))
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 10000)
  try {
    const response = await fetch(`${endpoint.replace(/\/$/, '')}/models`, { headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' }, signal: controller.signal })
    if (!response.ok) throw new Error(`服务返回 HTTP ${response.status}。`)
    const payload: unknown = await response.json()
    const models = payload && typeof payload === 'object' && Array.isArray((payload as { data?: unknown }).data) ? (payload as { data: { id?: unknown }[] }).data.map(item => typeof item.id === 'string' ? item.id : '').filter(Boolean) : []
    if (models.length && !models.includes(model.trim())) throw new Error(`服务已连接，但模型列表中没有“${model.trim()}”。`)
    return { ok: true, message: models.length ? `连接成功，已找到模型“${model.trim()}”。` : '连接成功，服务未返回可枚举的模型列表。' }
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw new Error('连接超时，请检查地址和网络。')
    throw error instanceof Error ? error : new Error('模型服务连接失败。')
  } finally {
    clearTimeout(timeout)
  }
})

ipcMain.handle('agent:ask', async (_event, endpoint: unknown, model: unknown, prompt: unknown, context: unknown) => {
  if (typeof endpoint !== 'string' || typeof model !== 'string' || typeof prompt !== 'string' || !prompt.trim() || !context || typeof context !== 'object') throw new Error('Agent 请求参数不完整。')
  if (!safeStorage.isEncryptionAvailable()) throw new Error('系统安全存储不可用，无法读取凭据。')
  let encoded = ''
  try {
    const parsed: unknown = JSON.parse(await fs.readFile(credentialsPath(), 'utf8'))
    encoded = parsed && typeof parsed === 'object' && typeof (parsed as { apiKey?: unknown }).apiKey === 'string' ? (parsed as { apiKey: string }).apiKey : ''
  } catch { /* Missing credentials are reported below. */ }
  if (!encoded) throw new Error('请先在工作区设置中保存模型 API Key。')
  const apiKey = safeStorage.decryptString(Buffer.from(encoded, 'base64'))
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 60000)
  const system = '你是 Shammaru 出题助手。请帮助出题者完善算法题，严谨指出风险。只能提出建议，不要声称已执行命令或写入文件。若建议修改中文题面，请在 JSON 中返回 proposedStatement；否则返回 null。只返回 JSON：{"message":"给出分析和建议","proposedStatement":"完整的新题面或 null"}。'
  try {
    const response = await fetch(`${endpoint.replace(/\/$/, '')}/chat/completions`, { method: 'POST', headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: model.trim(), temperature: 0.2, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: system }, { role: 'user', content: `当前题目上下文：\n${JSON.stringify(context)}\n\n出题者任务：\n${prompt.trim()}` }] }), signal: controller.signal })
    if (!response.ok) throw new Error(`模型服务返回 HTTP ${response.status}。`)
    const payload: unknown = await response.json()
    const content = payload && typeof payload === 'object' && Array.isArray((payload as { choices?: unknown }).choices) ? (payload as { choices: { message?: { content?: unknown } }[] }).choices[0]?.message?.content : undefined
    if (typeof content !== 'string' || !content.trim()) throw new Error('模型服务未返回有效内容。')
    let parsed: { message?: unknown; proposedStatement?: unknown }
    try { parsed = JSON.parse(content) as { message?: unknown; proposedStatement?: unknown } } catch { parsed = { message: content } }
    return { message: typeof parsed.message === 'string' ? parsed.message : content, proposedStatement: typeof parsed.proposedStatement === 'string' && parsed.proposedStatement.trim() ? parsed.proposedStatement : null }
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') throw new Error('Agent 请求超时，请稍后重试。')
    throw error instanceof Error ? error : new Error('Agent 请求失败。')
  } finally {
    clearTimeout(timeout)
  }
})

ipcMain.handle('project:git-status', async (_event, folder: unknown) => {
  if (typeof folder !== 'string') throw new Error('项目路径无效。')
  const canonicalFolder = await fs.realpath(folder)
  const branch = await runGit(canonicalFolder, ['branch', '--show-current']).catch(() => '')
  const status = await runGit(canonicalFolder, ['status', '--porcelain=v1']).catch(() => '')
  const head = await runGit(canonicalFolder, ['rev-parse', '--short', 'HEAD']).catch(() => '')
  const history = await runGit(canonicalFolder, ['log', '--pretty=format:%H%x1f%h%x1f%s%x1f%aI', '-20']).catch(() => '')
  return { branch: branch || 'main', head, dirty: Boolean(status), files: status ? status.split('\n').filter(Boolean) : [], commits: history ? history.split('\n').map(line => { const [id, shortId, message, createdAt] = line.split('\x1f'); return { id, shortId, message, createdAt } }) : [] }
})

ipcMain.handle('project:git-diff', async (_event, folder: unknown) => {
  if (typeof folder !== 'string') throw new Error('项目路径无效。')
  const canonicalFolder = await fs.realpath(folder)
  return runGit(canonicalFolder, ['diff', '--no-ext-diff', '--unified=3']).then(diff => diff.slice(0, 2 * 1024 * 1024))
})

ipcMain.handle('project:git-commit', async (_event, folder: unknown, message: unknown) => {
  if (typeof folder !== 'string' || typeof message !== 'string' || !message.trim()) throw new Error('提交说明不能为空。')
  const canonicalFolder = await fs.realpath(folder)
  await runGit(canonicalFolder, ['add', '-A'])
  await runGit(canonicalFolder, ['commit', '-m', message.trim()])
  return true
})

ipcMain.handle('project:git-revert', async (_event, folder: unknown, commit: unknown) => {
  if (typeof folder !== 'string' || typeof commit !== 'string' || !/^[0-9a-f]{7,64}$/i.test(commit)) throw new Error('提交标识无效。')
  const canonicalFolder = await fs.realpath(folder)
  await runGit(canonicalFolder, ['revert', '--no-edit', commit])
  return true
})

ipcMain.handle('project:export-snapshot', async (_event, folder: unknown, target: unknown, snapshot: unknown) => {
  if (typeof folder !== 'string' || typeof target !== 'string' || !snapshot || typeof snapshot !== 'object') throw new Error('导出数据无效。')
  const canonicalFolder = await fs.realpath(folder)
  if (!authorizedProjectFolders.has(canonicalFolder)) throw new Error('请先打开并授权此项目。')
  const safeTarget = target.replace(/[^A-Za-z0-9._-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48) || 'export'
  const directory = path.join(canonicalFolder, '.shammaru', 'exports')
  await fs.mkdir(directory, { recursive: true })
  const file = path.join(directory, `${new Date().toISOString().replace(/[:.]/g, '-')}-${safeTarget}.json`)
  await fs.writeFile(file, `${JSON.stringify(snapshot, null, 2)}\n`, { encoding: 'utf8', flag: 'wx' })
  return { path: file }
})

ipcMain.handle('project:export-package', async (_event, folder: unknown, target: unknown, snapshot: unknown) => {
  if (typeof folder !== 'string' || !['Polygon', 'Codeforces', 'DOMjudge', 'ICPC problem package'].includes(String(target)) || !snapshot || typeof snapshot !== 'object') throw new Error('题包导出参数无效。')
  const canonicalFolder = await fs.realpath(folder)
  if (!authorizedProjectFolders.has(canonicalFolder)) throw new Error('请先打开并授权此项目。')
  const safeTarget = safeName(String(target).toLowerCase())
  const temporary = await fs.mkdtemp(path.join(app.getPath('temp'), 'shammaru-package-'))
  const output = path.join(canonicalFolder, '.shammaru', 'exports', `${new Date().toISOString().replace(/[:.]/g, '-')}-${safeTarget}`)
  try {
    await createPackage(temporary, String(target), snapshot as Parameters<typeof createPackage>[2])
    await fs.mkdir(path.dirname(output), { recursive: true })
    await fs.cp(temporary, output, { recursive: true, errorOnExist: true })
    return { path: output }
  } finally {
    await fs.rm(temporary, { recursive: true, force: true }).catch(() => undefined)
  }
})

ipcMain.handle('project:open-resource', async (_event, folder: unknown, relativePath: unknown, content: unknown) => {
  if (typeof folder !== 'string' || typeof relativePath !== 'string' || typeof content !== 'string') throw new Error('资源打开参数无效。')
  const canonicalFolder = await fs.realpath(folder)
  if (!authorizedProjectFolders.has(canonicalFolder)) throw new Error('请先打开并授权此项目。')
  const target = path.resolve(canonicalFolder, relativePath)
  const relative = path.relative(canonicalFolder, target)
  if (!relative || relative.startsWith('..') || path.isAbsolute(relative)) throw new Error('资源路径必须位于项目目录内。')
  await fs.mkdir(path.dirname(target), { recursive: true })
  await fs.writeFile(target, content, 'utf8')
  const error = await shell.openPath(target)
  if (error) throw new Error(error)
  return { path: target }
})

ipcMain.handle('tools:detect', async () => {
  const candidates = [
    { id: 'cpp', label: 'C++', command: 'g++', args: ['--version'] },
    { id: 'java', label: 'Java', command: 'java', args: ['-version'] },
    { id: 'python', label: 'Python', command: process.platform === 'win32' ? 'python' : 'python3', args: ['--version'] },
    { id: 'docker', label: 'Docker', command: 'docker', args: ['--version'] },
  ]
  return Promise.all(candidates.map(async tool => {
    try {
      const result = await execFileAsync(tool.command, tool.args, { timeout: 4000 })
      return { id: tool.id, label: tool.label, available: true, version: (result.stdout || result.stderr).split('\n')[0].trim() }
    } catch {
      return { id: tool.id, label: tool.label, available: false, version: '' }
    }
  }))
})

ipcMain.handle('project:run-tests', async (_event, folder: unknown, source: unknown, tests: unknown, timeLimit: unknown, language: unknown) => {
  if (typeof folder !== 'string' || typeof source !== 'string' || !Array.isArray(tests) || tests.length === 0 || tests.length > 10000 || !['C++', 'Java', 'Python'].includes(String(language))) {
    throw new Error('测试运行参数无效。')
  }
  const canonicalFolder = await fs.realpath(folder)
  if (!authorizedProjectFolders.has(canonicalFolder)) throw new Error('请先通过系统目录选择器打开并授权此项目。')
  if (!source.trim() || Buffer.byteLength(source) > 2 * 1024 * 1024 || tests.some(test => !test || typeof test !== 'object' || typeof test.input !== 'string' || typeof test.expected !== 'string' || typeof test.id !== 'string' || Buffer.byteLength(test.input) > 4 * 1024 * 1024 || Buffer.byteLength(test.expected) > 4 * 1024 * 1024) || (tests as { input: string; expected: string }[]).reduce((total, test) => total + Buffer.byteLength(test.input) + Buffer.byteLength(test.expected), 0) > 64 * 1024 * 1024) {
    throw new Error('参考程序或测试数据格式无效。')
  }
  const requestedLimit = typeof timeLimit === 'number' && Number.isFinite(timeLimit) ? timeLimit : 2000
  const caseLimit = Math.max(250, Math.min(10000, requestedLimit * 2))
  const workDirectory = await fs.mkdtemp(path.join(app.getPath('temp'), 'shammaru-run-'))
  const selectedLanguage = String(language) as 'C++' | 'Java' | 'Python'
  const sourceFile = path.join(workDirectory, selectedLanguage === 'C++' ? 'main.cpp' : selectedLanguage === 'Java' ? 'Main.java' : 'main.py')
  const executable = path.join(workDirectory, process.platform === 'win32' ? 'solution.exe' : 'solution')
  let command = executable
  let commandArgs: string[] = []
  try {
    await fs.writeFile(sourceFile, source, { encoding: 'utf8', flag: 'wx' })
    try {
      if (selectedLanguage === 'C++') {
        await execFileAsync('g++', ['-std=c++17', '-O2', '-pipe', sourceFile, '-o', executable], { cwd: workDirectory, timeout: 30000, maxBuffer: 1024 * 1024 })
      } else if (selectedLanguage === 'Java') {
        await execFileAsync('javac', ['-encoding', 'UTF-8', sourceFile], { cwd: workDirectory, timeout: 30000, maxBuffer: 1024 * 1024 })
        command = process.platform === 'win32' ? 'java.exe' : 'java'; commandArgs = ['-cp', workDirectory, 'Main']
      } else {
        command = process.platform === 'win32' ? 'python' : 'python3'; commandArgs = [sourceFile]
      }
    } catch (error) {
      const details = error && typeof error === 'object' && 'stderr' in error ? String((error as { stderr?: unknown }).stderr ?? '').trim() : ''
      throw new Error(details || 'C++ 编译失败，请检查参考程序和本机 g++ 工具链。')
    }
    const results: { id: string; status: 'passed' | 'wrong-answer' | 'runtime-error' | 'time-limit'; timeMs: number; actual: string; error?: string }[] = []
    for (const test of tests as { id: string; input: string; expected: string }[]) {
      const result = await new Promise<{ status: 'passed' | 'wrong-answer' | 'runtime-error' | 'time-limit'; timeMs: number; actual: string; error?: string }>(resolve => {
        const started = performance.now()
        const child = spawn(command, commandArgs, { cwd: workDirectory, stdio: ['pipe', 'pipe', 'pipe'], windowsHide: true })
        const stdoutChunks: Buffer[] = []
        const stderrChunks: Buffer[] = []
        let outputBytes = 0
        let timedOut = false
        let outputExceeded = false
        const maxOutput = 4 * 1024 * 1024
        const timeout = setTimeout(() => { timedOut = true; child.kill() }, caseLimit)
        const collect = (chunk: Buffer, stream: 'stdout' | 'stderr') => {
          outputBytes += chunk.byteLength
          if (outputBytes > maxOutput) { outputExceeded = true; child.kill(); return }
          if (stream === 'stdout') stdoutChunks.push(chunk)
          else stderrChunks.push(chunk)
        }
        child.stdout.on('data', (chunk: Buffer) => { collect(chunk, 'stdout') })
        child.stderr.on('data', (chunk: Buffer) => { collect(chunk, 'stderr') })
        child.on('error', error => { clearTimeout(timeout); resolve({ status: 'runtime-error', timeMs: Math.round(performance.now() - started), actual: Buffer.concat(stdoutChunks).toString('utf8'), error: error.message }) })
        child.on('close', code => {
          clearTimeout(timeout)
          const timeMs = Math.round(performance.now() - started)
          const stdout = Buffer.concat(stdoutChunks).toString('utf8')
          const stderr = Buffer.concat(stderrChunks).toString('utf8')
          if (timedOut) resolve({ status: 'time-limit', timeMs, actual: stdout, error: `运行超过 ${caseLimit} ms。` })
          else if (outputExceeded) resolve({ status: 'runtime-error', timeMs, actual: stdout, error: '程序输出超过 4 MiB，已停止运行。' })
          else if (code !== 0) resolve({ status: 'runtime-error', timeMs, actual: stdout, error: stderr.trim() || `程序以状态码 ${code ?? '未知'} 退出。` })
          else {
            const normalize = (value: string) => value.replace(/\r\n/g, '\n').split('\n').map(line => line.trimEnd()).join('\n').trimEnd()
            resolve({ status: normalize(stdout) === normalize(test.expected) ? 'passed' : 'wrong-answer', timeMs, actual: stdout })
          }
        })
        child.stdin.on('error', () => undefined)
        child.stdin.end(test.input)
      })
      results.push({ id: test.id, ...result })
    }
    return results
  } finally {
    await fs.rm(workDirectory, { recursive: true, force: true }).catch(() => undefined)
  }
})

ipcMain.handle('project:run-generator', async (_event, folder: unknown, source: unknown, argumentsValue: unknown, language: unknown) => {
  if (typeof folder !== 'string' || typeof source !== 'string' || !['C++', 'Java', 'Python'].includes(String(language)) || !Array.isArray(argumentsValue) || !argumentsValue.length || argumentsValue.length > 10000 || !argumentsValue.every(args => Array.isArray(args) && args.every(arg => typeof arg === 'string') && JSON.stringify(args).length <= 4096)) throw new Error('生成器运行参数无效。')
  const canonicalFolder = await fs.realpath(folder)
  if (!authorizedProjectFolders.has(canonicalFolder)) throw new Error('请先通过系统目录选择器打开并授权此项目。')
  if (!source.trim() || Buffer.byteLength(source) > 2 * 1024 * 1024) throw new Error('生成器源码过大或为空。')
  const workDirectory = await fs.mkdtemp(path.join(app.getPath('temp'), 'shammaru-generator-'))
  const selectedLanguage = String(language) as 'C++' | 'Java' | 'Python'
  const sourceFile = path.join(workDirectory, selectedLanguage === 'C++' ? 'generator.cpp' : selectedLanguage === 'Java' ? 'Main.java' : 'generator.py')
  const executable = path.join(workDirectory, process.platform === 'win32' ? 'generator.exe' : 'generator')
  let command = executable
  let commandArgs: string[] = []
  try {
    await fs.writeFile(sourceFile, source, 'utf8')
    if (selectedLanguage === 'C++') await execFileAsync('g++', ['-std=c++17', '-O2', '-pipe', sourceFile, '-o', executable], { cwd: workDirectory, timeout: 30000, maxBuffer: 1024 * 1024 })
    else if (selectedLanguage === 'Java') { await execFileAsync('javac', ['-encoding', 'UTF-8', sourceFile], { cwd: workDirectory, timeout: 30000, maxBuffer: 1024 * 1024 }); command = process.platform === 'win32' ? 'java.exe' : 'java'; commandArgs = ['-cp', workDirectory, 'Main'] }
    else { command = process.platform === 'win32' ? 'python' : 'python3'; commandArgs = [sourceFile] }
    const output: string[] = []
    let totalBytes = 0
    for (const [index, extraArgs] of (argumentsValue as string[][]).entries()) {
      const result = await new Promise<{ output: string; error?: string }>(resolve => {
        const child = spawn(command, [...commandArgs, ...extraArgs], { cwd: workDirectory, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true })
        const stdout: Buffer[] = []; const stderr: Buffer[] = []; let bytes = 0; let failure = ''
        const timeout = setTimeout(() => { failure = '运行超过 10000 ms'; child.kill('SIGKILL') }, 10000)
        const collect = (chunk: Buffer, chunks: Buffer[]) => { bytes += chunk.byteLength; if (bytes <= 4 * 1024 * 1024) chunks.push(chunk); else { failure = '输出超过 4 MiB'; child.kill('SIGKILL') } }
        child.stdout.on('data', (chunk: Buffer) => collect(chunk, stdout))
        child.stderr.on('data', (chunk: Buffer) => collect(chunk, stderr))
        child.on('error', error => { clearTimeout(timeout); resolve({ output: '', error: error.message }) })
        child.on('close', code => { clearTimeout(timeout); resolve({ output: Buffer.concat(stdout).toString('utf8'), error: failure || (code === 0 ? undefined : Buffer.concat(stderr).toString('utf8').trim() || `生成器退出码 ${code ?? '未知'}。`) }) })
      })
      if (result.error) throw new Error(`第 ${index + 1} 个测试点生成失败：${result.error}`)
      if (!result.output.trim()) throw new Error(`第 ${index + 1} 个测试点生成器没有输出。`)
      totalBytes += Buffer.byteLength(result.output)
      if (totalBytes > 64 * 1024 * 1024) throw new Error('本批数据超过 64 MiB，请分批生成。')
      output.push(result.output)
    }
    return output
  } finally { await fs.rm(workDirectory, { recursive: true, force: true }).catch(() => undefined) }
})

ipcMain.handle('project:save', async (_event, folder: unknown, value: unknown) => {
  if (typeof folder !== 'string') throw new Error('项目路径无效。')
  const canonicalFolder = await fs.realpath(folder)
  if (!authorizedProjectFolders.has(canonicalFolder)) throw new Error('请重新通过系统目录选择器授权此项目后再保存。')
  if (!isLocalProjectData(value)) throw new Error('项目数据格式无效，未保存。')
  const target = projectDataPath(canonicalFolder)
  const directory = path.dirname(target)
  await fs.mkdir(directory, { recursive: true })
  const previous = projectWrites.get(canonicalFolder) ?? Promise.resolve()
  const write = previous.catch(() => undefined).then(async () => {
    const temporary = path.join(directory, `.project-${process.pid}-${Date.now()}-${Math.random().toString(16).slice(2)}.tmp`)
    try {
      await fs.writeFile(temporary, `${JSON.stringify(value, null, 2)}\n`, { encoding: 'utf8', flag: 'wx' })
      await fs.rename(temporary, target)
    } catch (error) {
      await fs.rm(temporary, { force: true }).catch(() => undefined)
      throw error
    }
  })
  projectWrites.set(canonicalFolder, write)
  try { await write } finally { if (projectWrites.get(canonicalFolder) === write) projectWrites.delete(canonicalFolder) }
  return true
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
    win = null
  }
})

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

app.whenReady().then(createWindow)
