/// <reference types="vite-plugin-electron/electron-env" />

declare namespace NodeJS {
  interface ProcessEnv {
    /**
     * The built directory structure
     *
     * ```tree
     * ├─┬─┬ dist
     * │ │ └── index.html
     * │ │
     * │ ├─┬ dist-electron
     * │ │ ├── main.js
     * │ │ └── preload.js
     * │
     * ```
     */
    APP_ROOT: string
    /** /dist/ or /public/ */
    VITE_PUBLIC: string
  }
}

// Used in Renderer process, expose in `preload.ts`
interface Window {
  ipcRenderer: import('electron').IpcRenderer
  windowControls?: {
    minimize: () => void
    toggleMaximize: () => void
    close: () => void
    isMaximized: () => Promise<boolean>
    onMaximizedChange: (listener: (maximized: boolean) => void) => () => void
  }
  projectFiles?: {
    openRecent: (folder: string) => Promise<{ path: string; name: string; project: import('../src/features/workspace/model').LocalProjectData | null }>
    openFolder: () => Promise<{ path: string; name: string; project: import('../src/features/workspace/model').LocalProjectData | null } | null>
    createFolder: (name: string) => Promise<{ path: string; name: string; project: import('../src/features/workspace/model').LocalProjectData } | null>
    loadRecentProjects: () => Promise<import('../src/features/workspace/model').Project[]>
    saveRecentProjects: (projects: import('../src/features/workspace/model').Project[]) => Promise<boolean>
    credentialsStatus: () => Promise<boolean>
    listModels: (endpoint: string) => Promise<string[]>
    saveCredentials: (apiKey: string) => Promise<boolean>
    testModelConnection: (endpoint: string, model: string) => Promise<{ ok: boolean; message: string }>
    askAgent: (endpoint: string, model: string, prompt: string, context: unknown, folder?: string) => Promise<{ message: string; proposedStatement: string | null }>
    saveProject: (folder: string, project: import('../src/features/workspace/model').LocalProjectData) => Promise<boolean>
    gitStatus: (folder: string) => Promise<{ branch: string; head: string; dirty: boolean; files: string[]; commits: { id: string; shortId: string; message: string; createdAt: string }[] }>
    gitDiff: (folder: string) => Promise<string>
    gitCommit: (folder: string, message: string) => Promise<boolean>
    gitRevert: (folder: string, commit: string) => Promise<boolean>
    exportSnapshot: (folder: string, target: string, snapshot: unknown) => Promise<{ path: string }>
    exportPackage: (folder: string, target: string, snapshot: unknown) => Promise<{ path: string } | null>
    openResource: (folder: string, relativePath: string, content: string) => Promise<{ path: string }>
    compileLatex: (folder: string, content: string, config: import('../src/features/workspace/model').LatexConfig, slug: string) => Promise<{ ok: boolean; output: string; pdf?: string }>
    detectTools: () => Promise<{ id: string; label: string; available: boolean; version: string }[]>
    runTests: (folder: string, source: string, tests: import('../src/features/workspace/model').TestCase[], timeLimit: number, language: import('../src/features/workspace/model').CodeResource['language']) => Promise<{ id: string; status: 'passed' | 'wrong-answer' | 'runtime-error' | 'time-limit'; timeMs: number; actual: string; error?: string }[]>
    runGenerator: (folder: string, source: string, argumentsValue: string[][], language: import('../src/features/workspace/model').CodeResource['language']) => Promise<string[]>
  }
}
