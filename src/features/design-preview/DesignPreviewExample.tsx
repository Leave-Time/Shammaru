import { useState } from 'react'
import {
  Home,
  Library,
  Beaker,
  History,
  Settings2,
  ChevronDown,
  Plus,
  Search,
  Sparkles,
  Play,
  Save,
  X,
  LoaderCircle,
  FileText,
  MessageCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import './DesignPreviewExample.css'

export default function DesignPreviewExample() {
  const [agentOpen, setAgentOpen] = useState(true)
  const [viewMode, setViewMode] = useState<'source' | 'preview' | 'split'>('split')
  const [tabOpen, setTabOpen] = useState<'statement' | 'solution' | 'tests' | 'config'>('statement')
  const [running, setRunning] = useState(false)

  return (
    <div className="design-preview-shell">
      {/* Window Title Bar */}
      <header className="titlebar">
        <div className="titlebar-content">
          <span className="titlebar-title">shammaru — 星轨之间</span>
          <div className="titlebar-spacer" />
          <span className="titlebar-status">● saved</span>
          <span className="titlebar-branch">main</span>
          <Button size="sm" variant="ghost">
            <span className="text-xs">⌘K</span>
          </Button>
          <Button size="sm" variant="ghost">
            Agent
          </Button>
          <Button size="sm" variant="ghost">
            <Settings2 size={16} />
          </Button>
        </div>
      </header>

      <div className="main-grid" data-agent-open={agentOpen}>
        {/* Global Navigation Rail */}
        <aside className="rail">
          <div className="rail-logo">sh</div>
          <nav className="rail-items">
            <button
              className="rail-item active"
              title="工作区"
              aria-label="工作区"
            >
              <Home size={18} />
            </button>
            <button
              className="rail-item"
              title="题库"
              aria-label="题库"
            >
              <Library size={18} />
            </button>
            <button
              className="rail-item"
              title="测试"
              aria-label="测试"
            >
              <Beaker size={18} />
            </button>
            <button
              className="rail-item"
              title="历史"
              aria-label="历史"
            >
              <History size={18} />
            </button>
          </nav>
          <div className="rail-bottom">
            <button
              className="rail-item"
              title="设置"
              aria-label="设置"
            >
              <Settings2 size={18} />
            </button>
            <div className="rail-avatar">L</div>
          </div>
        </aside>

        {/* Project Navigator */}
        <aside className="navigator">
          <div className="nav-header">
            <strong>WORKSPACE</strong>
          </div>
          <div className="nav-search">
            <Search size={14} />
            <Input placeholder="搜索题目…" />
          </div>
          <div className="nav-section">
            <div className="nav-section-label">RECENT PROJECTS</div>
            <div className="nav-tree">
              <button className="nav-item active">
                <ChevronDown size={16} />
                <span>autumn-2026</span>
                <Badge variant="outline" className="ml-auto">2</Badge>
              </button>
              <div className="nav-subtree">
                <button className="nav-item level-2">
                  <FileText size={14} />
                  <span>星轨之间</span>
                  <Badge variant="secondary" className="ml-auto">A</Badge>
                </button>
                <button className="nav-item level-2">
                  <FileText size={14} />
                  <span>无声的信号</span>
                  <Badge variant="secondary" className="ml-auto">B</Badge>
                </button>
                <button className="nav-item level-2 add">
                  <Plus size={14} />
                  <span>新建题目</span>
                </button>
              </div>
            </div>
          </div>

          <div className="nav-footer">
            <div className="nav-footer-status">
              <span className="status-dot" />
              <span>本机项目</span>
              <span className="text-xs text-muted-foreground">自动保存</span>
            </div>
          </div>
        </aside>

        {/* Main Editor Area */}
        <main className="editor-main">
          {/* Tab Bar */}
          <div className="tab-bar">
            <div className="tabs">
              {(['statement', 'solution', 'tests', 'config'] as const).map((tab) => (
                <button
                  key={tab}
                  className={`tab ${tab === tabOpen ? 'active' : ''}`}
                  onClick={() => setTabOpen(tab)}
                >
                  {{
                    statement: '题面',
                    solution: '解法',
                    tests: '测试',
                    config: '配置',
                  }[tab]}
                </button>
              ))}
            </div>
            <div className="tab-spacer" />
            {running ? (
              <div className="text-xs flex items-center gap-2 px-3">
                <LoaderCircle size={14} className="animate-spin" />
                Running tests…
              </div>
            ) : (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setRunning(true)}
              >
                <Play size={14} />
                Run
              </Button>
            )}
          </div>

          {/* Problem Header */}
          <div className="problem-header">
            <div>
              <h1>星轨之间</h1>
              <div className="problem-meta">
                <Badge>Easy</Badge>
                <span className="meta-divider">·</span>
                <span className="text-xs text-muted-foreground">Implementation</span>
                <span className="meta-divider">·</span>
                <span className="text-xs text-muted-foreground">36 tests</span>
              </div>
            </div>
            <div className="flex gap-2">
              <span className="text-xs text-muted-foreground">● Unsaved</span>
              <Button size="sm">
                <Save size={14} />
                Save
              </Button>
            </div>
          </div>

          {/* Editor Toolbar */}
          <div className="editor-toolbar">
            <div className="view-mode">
              {(['source', 'preview', 'split'] as const).map((mode) => (
                <button
                  key={mode}
                  className={`view-button ${viewMode === mode ? 'active' : ''}`}
                  onClick={() => setViewMode(mode)}
                >
                  {{
                    source: 'Source',
                    preview: 'Preview',
                    split: 'Split',
                  }[mode]}
                </button>
              ))}
            </div>
            <div className="toolbar-spacer" />
            <Select defaultValue="cpp">
              <SelectTrigger className="w-24">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cpp">C++</SelectItem>
                <SelectItem value="py">Python</SelectItem>
                <SelectItem value="java">Java</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Editor Content */}
          <div className="editor-content">
            {viewMode === 'split' && (
              <>
                <div className="editor-pane">
                  <div className="monaco-placeholder">
                    <div className="placeholder-text">
                      Monaco Editor would render here
                    </div>
                    <div className="placeholder-sample">
                      <pre>{`# Problem Statement\n\nYou are given...\n\n## Input\n\n## Output`}</pre>
                    </div>
                  </div>
                </div>
                <div className="editor-divider" />
              </>
            )}
            <div className="preview-pane">
              <article className="statement-content">
                <h2>问题描述</h2>
                <p>给你 n 个不同的球，你需要将它们放入 m 个不同的盒子中...</p>

                <h2>输入格式</h2>
                <p>第一行包含两个整数 n 和 m...</p>

                <h2>输出格式</h2>
                <p>输出一个整数表示方案数...</p>

                <h2>样例输入</h2>
                <pre>3 2</pre>

                <h2>样例输出</h2>
                <pre>3</pre>

                <h2>提示</h2>
                <p>这是一个组合计数问题...</p>
              </article>
            </div>
          </div>

          {/* Status Bar */}
          <footer className="status-bar">
            <div className="status-left">
              <span className="status-item">
                <span className="status-indicator">●</span> saved
              </span>
              <span className="status-item">main</span>
              <span className="status-item">Problems 3</span>
              <span className="status-item">Tests 36</span>
            </div>
            <div className="status-right">
              <span className="status-item">UTF-8</span>
              <span className="status-item">LF</span>
              <span className="status-item">C++</span>
            </div>
          </footer>
        </main>

        {/* Agent Context Panel */}
        {agentOpen && (
          <aside className="agent-panel">
            <div className="agent-header">
              <div className="agent-title">
                <Sparkles size={14} />
                <strong>Agent</strong>
              </div>
              <Button
                size="icon-xs"
                variant="ghost"
                onClick={() => setAgentOpen(false)}
              >
                <X size={14} />
              </Button>
            </div>

            <div className="agent-context">
              <span className="text-xs font-medium">CURRENT CONTEXT</span>
              <div className="context-item">
                <FileText size={12} />
                <span>星轨之间 · 题面</span>
              </div>
              <Badge variant="secondary" className="text-xs">
                Ready
              </Badge>
            </div>

            <div className="agent-messages">
              <div className="message-section">
                <span className="message-label">
                  <Sparkles size={12} />
                  Agent Suggestions
                </span>
                <div className="suggestion-list">
                  <button className="suggestion-item">
                    <MessageCircle size={12} />
                    检查题面的边界条件
                  </button>
                  <button className="suggestion-item">
                    <MessageCircle size={12} />
                    设计一组极限测试数据
                  </button>
                  <button className="suggestion-item">
                    <MessageCircle size={12} />
                    审查参考实现的复杂度
                  </button>
                </div>
              </div>
            </div>

            <div className="agent-composer">
              <Textarea
                placeholder="描述要审校或完善的部分…"
                className="h-20"
              />
              <div className="composer-actions">
                <span className="text-xs text-muted-foreground">
                  审校 Agent · 修改需确认
                </span>
                <Button size="sm">
                  <Play size={12} />
                  Ask
                </Button>
              </div>
            </div>

            <footer className="agent-footer">
              <span className="text-xs text-muted-foreground">
                Agent 不会静默修改文件
              </span>
            </footer>
          </aside>
        )}
      </div>
    </div>
  )
}
