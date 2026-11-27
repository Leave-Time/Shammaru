import { lazy, Suspense, useState } from 'react'
import { FileCode2, Plus } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable'
import type { CodeResource, Problem } from '@/features/workspace/model'

const CodeEditor = lazy(() => import('@/features/editor/CodeEditor'))

interface CodeViewProps {
  problem: Problem
  isDark: boolean
  onChange: (patch: Partial<Problem>) => void
}

const monacoLanguage: Record<CodeResource['language'], string> = { 'C++': 'cpp', Java: 'java', Python: 'python' }

// 旧数据只有 problem.code，没有 resources 时把它当作参考实现展示
function getResources(problem: Problem): CodeResource[] {
  if (problem.resources?.length) return problem.resources
  return [{ id: 'std', role: '参考实现', path: 'std.cpp', language: 'C++', content: problem.code, expectedVerdict: 'AC' }]
}

export function CodeView({ problem, isDark, onChange }: CodeViewProps) {
  const resources = getResources(problem)
  const [activeId, setActiveId] = useState(resources[0]?.id)
  const resource = resources.find((r) => r.id === activeId) ?? resources[0]

  const updateContent = (content: string) => {
    if (!problem.resources?.length) return onChange({ code: content })
    onChange({ resources: problem.resources.map((r) => (r.id === resource.id ? { ...r, content } : r)) })
  }

  return (
    <ResizablePanelGroup orientation="horizontal" className="view">
      <ResizablePanel defaultSize="240px" minSize="180px" maxSize="40%">
        <div className="resource-list">
          <div className="view-toolbar">
            <span className="view-toolbar-title">代码资源</span>
            <Button variant="ghost" size="icon-xs" className="view-toolbar-end" aria-label="添加代码资源">
              <Plus />
            </Button>
          </div>
          <div className="resource-items">
            {resources.map((item) => (
              <button
                key={item.id}
                className={`resource-item ${item.id === resource.id ? 'active' : ''}`}
                onClick={() => setActiveId(item.id)}
              >
                <FileCode2 size={14} />
                <span className="resource-item-text">
                  <span className="resource-item-path">{item.path}</span>
                  <span className="resource-item-role">{item.role} · {item.language}</span>
                </span>
                {item.expectedVerdict && <Badge variant="outline">{item.expectedVerdict}</Badge>}
              </button>
            ))}
          </div>
        </div>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel minSize="40%">
        <div className="view">
          <div className="view-toolbar">
            <span className="view-toolbar-title">{resource.path}</span>
            <span className="view-toolbar-meta">{resource.role}</span>
            <span className="view-toolbar-meta view-toolbar-end">{resource.language} · UTF-8</span>
          </div>
          <div className="view-body">
            <Suspense fallback={<p className="workspace-loading">正在加载编辑器…</p>}>
              <CodeEditor
                key={resource.id}
                dark={isDark}
                language={monacoLanguage[resource.language]}
                value={resource.content}
                onChange={updateContent}
              />
            </Suspense>
          </div>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
