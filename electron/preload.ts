import { ipcRenderer, contextBridge } from 'electron'

// --------- Expose some API to the Renderer process ---------
contextBridge.exposeInMainWorld('ipcRenderer', {
  on(...args: Parameters<typeof ipcRenderer.on>) {
    const [channel, listener] = args
    return ipcRenderer.on(channel, (event, ...args) => listener(event, ...args))
  },
  off(...args: Parameters<typeof ipcRenderer.off>) {
    const [channel, ...omit] = args
    return ipcRenderer.off(channel, ...omit)
  },
  send(...args: Parameters<typeof ipcRenderer.send>) {
    const [channel, ...omit] = args
    return ipcRenderer.send(channel, ...omit)
  },
  invoke(...args: Parameters<typeof ipcRenderer.invoke>) {
    const [channel, ...omit] = args
    return ipcRenderer.invoke(channel, ...omit)
  },

  // You can expose other APTs you need here.
  // ...
})

contextBridge.exposeInMainWorld('windowControls', {
  minimize: () => ipcRenderer.send('window:minimize'),
  toggleMaximize: () => ipcRenderer.send('window:maximize-toggle'),
  close: () => ipcRenderer.send('window:close'),
  isMaximized: () => ipcRenderer.invoke('window:is-maximized') as Promise<boolean>,
  onMaximizedChange: (listener: (maximized: boolean) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, maximized: boolean) => listener(maximized)
    ipcRenderer.on('window:maximized-changed', handler)
    return () => ipcRenderer.removeListener('window:maximized-changed', handler)
  },
})

contextBridge.exposeInMainWorld('projectFiles', {
  openRecent: (folder: string) => ipcRenderer.invoke('project:open-recent', folder) as Promise<{ path: string; name: string; project: import('../src/features/workspace/model').LocalProjectData | null }>,
  openFolder: () => ipcRenderer.invoke('project:open-folder') as Promise<{ path: string; name: string; project: import('../src/features/workspace/model').LocalProjectData | null } | null>,
  createFolder: (name: string) => ipcRenderer.invoke('project:create-folder', name) as Promise<{ path: string; name: string; project: import('../src/features/workspace/model').LocalProjectData } | null>,
  loadRecentProjects: () => ipcRenderer.invoke('project:recent-load') as Promise<import('../src/features/workspace/model').Project[]>,
  saveRecentProjects: (projects: import('../src/features/workspace/model').Project[]) => ipcRenderer.invoke('project:recent-save', projects) as Promise<boolean>,
  credentialsStatus: () => ipcRenderer.invoke('credentials:status') as Promise<boolean>,
  listModels: (endpoint: string) => ipcRenderer.invoke('model:list', endpoint) as Promise<string[]>,
  saveCredentials: (apiKey: string) => ipcRenderer.invoke('credentials:save', apiKey) as Promise<boolean>,
  testModelConnection: (endpoint: string, model: string) => ipcRenderer.invoke('model:test-connection', endpoint, model) as Promise<{ ok: boolean; message: string }>,
  askAgent: (endpoint: string, model: string, prompt: string, context: unknown, folder?: string) => ipcRenderer.invoke('agent:ask', endpoint, model, prompt, context, folder) as Promise<{ message: string; proposedStatement: string | null }>,
  saveProject: (folder: string, project: import('../src/features/workspace/model').LocalProjectData) => ipcRenderer.invoke('project:save', folder, project) as Promise<boolean>,
  gitStatus: (folder: string) => ipcRenderer.invoke('project:git-status', folder) as Promise<{ branch: string; head: string; dirty: boolean; files: string[]; commits: { id: string; shortId: string; message: string; createdAt: string }[] }>,
  gitDiff: (folder: string) => ipcRenderer.invoke('project:git-diff', folder) as Promise<string>,
  gitCommit: (folder: string, message: string) => ipcRenderer.invoke('project:git-commit', folder, message) as Promise<boolean>,
  gitRevert: (folder: string, commit: string) => ipcRenderer.invoke('project:git-revert', folder, commit) as Promise<boolean>,
  exportSnapshot: (folder: string, target: string, snapshot: unknown) => ipcRenderer.invoke('project:export-snapshot', folder, target, snapshot) as Promise<{ path: string }>,
  exportPackage: (folder: string, target: string, snapshot: unknown) => ipcRenderer.invoke('project:export-package', folder, target, snapshot) as Promise<{ path: string } | null>,
  openResource: (folder: string, relativePath: string, content: string) => ipcRenderer.invoke('project:open-resource', folder, relativePath, content) as Promise<{ path: string }>,
  compileLatex: (folder: string, content: string, config: import('../src/features/workspace/model').LatexConfig, slug: string) => ipcRenderer.invoke('project:compile-latex', folder, content, config, slug) as Promise<{ ok: boolean; output: string; pdf?: string }>,
  detectTools: () => ipcRenderer.invoke('tools:detect') as Promise<{ id: string; label: string; available: boolean; version: string }[]>,
  runTests: (folder: string, source: string, tests: import('../src/features/workspace/model').TestCase[], timeLimit: number, language: import('../src/features/workspace/model').CodeResource['language']) => ipcRenderer.invoke('project:run-tests', folder, source, tests, timeLimit, language) as Promise<{ id: string; status: 'passed' | 'wrong-answer' | 'runtime-error' | 'time-limit'; timeMs: number; actual: string; error?: string }[]>,
  runGenerator: (folder: string, source: string, argumentsValue: string[][], language: import('../src/features/workspace/model').CodeResource['language']) => ipcRenderer.invoke('project:run-generator', folder, source, argumentsValue, language) as Promise<string[]>,
})
