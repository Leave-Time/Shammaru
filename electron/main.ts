import { app, BrowserWindow, dialog, ipcMain } from 'electron'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { promises as fs } from 'node:fs'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import type { LocalProjectData } from '../src/features/workspace/model'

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

async function runGit(folder: string, args: string[]) {
  if (!authorizedProjectFolders.has(folder)) throw new Error('请先打开并授权此项目。')
  try { return (await execFileAsync('git', ['-C', folder, ...args], { maxBuffer: 2 * 1024 * 1024 })).stdout.trim() } catch (error) {
    const message = error && typeof error === 'object' && 'stderr' in error ? String((error as { stderr?: unknown }).stderr || '') : ''
    throw new Error(message.trim() || 'Git 操作失败。')
  }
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

ipcMain.handle('project:git-status', async (_event, folder: unknown) => {
  if (typeof folder !== 'string') throw new Error('项目路径无效。')
  const canonicalFolder = await fs.realpath(folder)
  const branch = await runGit(canonicalFolder, ['branch', '--show-current']).catch(() => '')
  const status = await runGit(canonicalFolder, ['status', '--porcelain=v1']).catch(() => '')
  const head = await runGit(canonicalFolder, ['rev-parse', '--short', 'HEAD']).catch(() => '')
  const history = await runGit(canonicalFolder, ['log', '--pretty=format:%H%x1f%h%x1f%s%x1f%aI', '-20']).catch(() => '')
  return { branch: branch || 'main', head, dirty: Boolean(status), files: status ? status.split('\n').filter(Boolean) : [], commits: history ? history.split('\n').map(line => { const [id, shortId, message, createdAt] = line.split('\x1f'); return { id, shortId, message, createdAt } }) : [] }
})

ipcMain.handle('project:git-commit', async (_event, folder: unknown, message: unknown) => {
  if (typeof folder !== 'string' || typeof message !== 'string' || !message.trim()) throw new Error('提交说明不能为空。')
  const canonicalFolder = await fs.realpath(folder)
  await runGit(canonicalFolder, ['add', '-A'])
  await runGit(canonicalFolder, ['commit', '-m', message.trim()])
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
