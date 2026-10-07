import Editor, { DiffEditor, loader } from '@monaco-editor/react'
import * as monaco from 'monaco-editor'
import EditorWorker from 'monaco-editor/editor/editor.worker.js?worker'

self.MonacoEnvironment = { getWorker: () => new EditorWorker() }

loader.config({ monaco })

export default function CodeEditor({ value, onChange, language = 'markdown', dark, original }: { value: string; onChange?: (value: string) => void; language?: string; dark: boolean; original?: string }) {
  const options = { minimap: { enabled: false }, fontSize: 13, lineHeight: 23, fontFamily: '"JetBrains Mono", "SFMono-Regular", Consolas, monospace', padding: { top: 20 }, scrollBeyondLastLine: false, automaticLayout: true, wordWrap: 'on' as const, tabSize: 4, readOnly: !onChange }
  return original !== undefined ? <DiffEditor height="100%" original={original} modified={value} language={language} theme={dark ? 'vs-dark' : 'light'} options={{ ...options, readOnly: true, renderSideBySide: false }} /> : <Editor height="100%" value={value} onChange={v => onChange?.(v ?? '')} language={language} theme={dark ? 'vs-dark' : 'light'} options={options} loading={<div className="muted p-6">正在加载编辑器…</div>} />
}
