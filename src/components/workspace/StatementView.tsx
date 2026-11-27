import { lazy, Suspense, useState } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Code2, Columns2, Eye } from 'lucide-react'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import type { Problem } from '@/features/workspace/model'

const CodeEditor = lazy(() => import('@/features/editor/CodeEditor'))

type View = 'source' | 'split' | 'preview'

interface StatementViewProps {
  problem: Problem
  isDark: boolean
  onChange: (patch: Partial<Problem>) => void
}

const localeLabels: Record<string, string> = { 'zh-CN': '简体中文', en: 'English' }

export function StatementView({ problem, isDark, onChange }: StatementViewProps) {
  const [view, setView] = useState<View>('split')
  const [locale, setLocale] = useState('zh-CN')
  const text = problem.statements[locale] ?? ''

  const editor = (
    <Suspense fallback={<p className="workspace-loading">正在加载编辑器…</p>}>
      <CodeEditor
        dark={isDark}
        value={text}
        onChange={(value) => onChange({ statements: { ...problem.statements, [locale]: value } })}
      />
    </Suspense>
  )

  const preview = (
    <article className="statement-doc">
      {text ? (
        <Markdown remarkPlugins={[remarkGfm]}>{text}</Markdown>
      ) : (
        <p className="statement-doc-empty">这个语言还没有题面，在左侧开始编写。</p>
      )}
    </article>
  )

  return (
    <div className="view">
      <div className="view-toolbar">
        <NativeSelect
          size="sm"
          aria-label="题面语言"
          value={locale}
          onChange={(e) => setLocale(e.target.value)}
        >
          {Object.keys(problem.statements).map((key) => (
            <NativeSelectOption key={key} value={key}>{localeLabels[key] ?? key}</NativeSelectOption>
          ))}
        </NativeSelect>
        <span className="view-toolbar-meta">{problem.format} · {text.length} 字符</span>
        <ToggleGroup
          className="view-toolbar-end"
          variant="outline"
          size="sm"
          spacing={0}
          value={[view]}
          onValueChange={(value) => value[0] && setView(value[0] as View)}
          aria-label="题面视图"
        >
          <ToggleGroupItem value="source" aria-label="仅源码"><Code2 /></ToggleGroupItem>
          <ToggleGroupItem value="split" aria-label="分栏"><Columns2 /></ToggleGroupItem>
          <ToggleGroupItem value="preview" aria-label="仅预览"><Eye /></ToggleGroupItem>
        </ToggleGroup>
      </div>

      <div className="view-body">
        {view === 'split' ? (
          <ResizablePanelGroup orientation="horizontal">
            <ResizablePanel defaultSize="50" minSize="25">{editor}</ResizablePanel>
            <ResizableHandle />
            <ResizablePanel defaultSize="50" minSize="25">{preview}</ResizablePanel>
          </ResizablePanelGroup>
        ) : view === 'source' ? (
          editor
        ) : (
          preview
        )}
      </div>
    </div>
  )
}
