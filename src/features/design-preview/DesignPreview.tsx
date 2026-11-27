import { useState } from 'react'
import {
  Activity,
  Bot,
  Braces,
  Check,
  ChevronDown,
  ChevronRight,
  CircleDot,
  Command,
  FileCode2,
  FileText,
  GitBranch,
  Home,
  PanelRight,
  Play,
  Plus,
  Search,
  Settings2,
  Sparkles,
  TestTube2,
  X,
  Zap,
} from 'lucide-react'
import './DesignPreview.css'

const codeLines = [
  ['1', '#include <bits/stdc++.h>', 'purple'],
  ['2', 'using namespace std;', 'muted'],
  ['3', '', 'muted'],
  ['4', 'int main() {', 'blue'],
  ['5', '    ios::sync_with_stdio(false);', 'text'],
  ['6', '    cin.tie(nullptr);', 'text'],
  ['7', '    int n, m; cin >> n >> m;', 'yellow'],
  ['8', '    vector<vector<pair<int,ll>>> graph(n);', 'text'],
  ['9', '    for (int i = 0; i < m; ++i) {', 'blue'],
  ['10', '        int u, v; ll w;', 'text'],
  ['11', '        cin >> u >> v >> w;', 'yellow'],
  ['12', '        graph[u].push_back({v, w});', 'text'],
  ['13', '    }', 'blue'],
  ['14', '    // Dijkstra on the route graph', 'comment'],
  ['15', '    return 0;', 'yellow'],
  ['16', '}', 'blue'],
]

const tests = [
  { id: '001', group: '基础边界', state: 'passed', time: '12ms' },
  { id: '002', group: '基础边界', state: 'passed', time: '14ms' },
  { id: '003', group: '随机数据', state: 'pending', time: '—' },
  { id: '004', group: '随机数据', state: 'failed', time: '48ms' },
]

export default function DesignPreview() {
  const [activeTab, setActiveTab] = useState<'statement' | 'tests'>('statement')
  const [agentOpen, setAgentOpen] = useState(true)
  const [running, setRunning] = useState(false)
  const [commandOpen, setCommandOpen] = useState(false)
  const [railExpanded, setRailExpanded] = useState(false)

  function runTests() {
    setRunning(true)
    window.setTimeout(() => setRunning(false), 1800)
  }

  return (
    <div className="preview-app">
      <aside className={`preview-rail ${railExpanded ? 'expanded' : ''}`}>
        <button className="preview-logo" aria-label="Shammaru" onClick={() => setRailExpanded(value => !value)}><span>sh</span><strong>shammaru</strong></button>
        <div className="rail-items">
          <button className="rail-item active" aria-label="工作区"><Home size={17} /><span>工作区</span></button>
          <button className="rail-item" aria-label="题库"><FileText size={17} /><span>题库</span></button>
          <button className="rail-item" aria-label="测试"><TestTube2 size={17} /><span>测试</span></button>
          <button className="rail-item" aria-label="版本"><GitBranch size={17} /><span>版本</span></button>
        </div>
        <div className="rail-bottom">
          <button className="rail-item" aria-label="设置"><Settings2 size={17} /><span>设置</span></button>
          <div className="preview-avatar">L</div>
        </div>
      </aside>

      <aside className="preview-navigator">
        <div className="navigator-head"><div><span className="eyebrow">WORKSPACE</span><strong>秋季训练赛 2026</strong></div><button className="icon-button" aria-label="更多项目"><ChevronDown size={15} /></button></div>
        <button className="navigator-search" onClick={() => setCommandOpen(true)}><Search size={14} /><span>搜索题目、资源…</span><kbd><Command size={10} />K</kbd></button>
        <div className="navigator-section"><span>当前项目</span><button className="icon-button" aria-label="新建题目"><Plus size={14} /></button></div>
        <div className="navigator-tree">
          <div className="tree-project"><ChevronDown size={14} /><span className="project-mark">A</span><strong>秋季训练赛 2026</strong></div>
          <button className="tree-row selected"><FileText size={14} /><span>星轨之间</span><span className="tree-letter">A</span></button>
          <button className="tree-row"><FileText size={14} /><span>无声的信号</span><span className="tree-letter">B</span></button>
          <button className="tree-row"><FileText size={14} /><span>迷雾中的坐标</span><span className="tree-letter">C</span></button>
          <button className="new-problem"><Plus size={14} />新建题目</button>
        </div>
        <div className="navigator-foot"><div className="save-state"><span className="status-pip" />本地项目已保存</div><div className="workspace-user"><div className="preview-avatar small">L</div><div><strong>本地工作区</strong><span>离线优先</span></div><Sparkles size={14} /></div></div>
      </aside>

      <main className="preview-main">
        <header className="preview-topbar">
          <div className="breadcrumbs"><span>秋季训练赛 2026</span><ChevronRight size={13} /><strong>星轨之间</strong></div>
          <div className="topbar-actions"><span className="saved-label"><span className="status-pip" />saved</span><button className="branch-button"><GitBranch size={13} />main</button><button className="topbar-icon" aria-label="命令面板" onClick={() => setCommandOpen(true)}><Command size={15} /></button><button className={`agent-toggle ${agentOpen ? 'on' : ''}`} onClick={() => setAgentOpen(value => !value)}><PanelRight size={15} />Agent</button></div>
        </header>
        <div className="preview-workspace">
          <section className="preview-editor">
            <div className="problem-titlebar"><div><div className="title-context"><span>PROBLEM A</span><span className="dot-separator" />传统题</div><h1>星轨之间</h1><p>最短路 · 图论 · 2s / 256MB</p></div><div className="title-actions"><button className="ghost-button"><Braces size={14} />配置</button><button className="run-button" onClick={runTests} disabled={running}><Play size={14} fill="currentColor" />{running ? '运行中…' : '运行测试'}</button></div></div>
            <div className="editor-tabs"><button className={activeTab === 'statement' ? 'active' : ''} onClick={() => setActiveTab('statement')}><FileText size={14} />题面</button><button><FileCode2 size={14} />解法</button><button className={activeTab === 'tests' ? 'active' : ''} onClick={() => setActiveTab('tests')}><TestTube2 size={14} />测试<span className="tab-count">36</span></button><button><Settings2 size={14} />配置</button><div className="editor-tab-spacer" /><button className="editor-mode">分屏 <ChevronDown size={13} /></button></div>
            {activeTab === 'statement' ? <div className="statement-layout"><div className="code-pane"><div className="pane-toolbar"><span><CircleDot size={12} />statement.md</span><span className="pane-meta">Markdown · UTF-8</span></div><div className="code-lines">{codeLines.map(([line, code, tone]) => <div className="code-line" key={line}><span className="line-number">{line}</span><code className={tone}>{code || ' '}</code></div>)}</div></div><div className="document-pane"><div className="pane-toolbar"><span>Preview</span><span className="pane-meta">中文 · 自动保存</span></div><article className="document"><div className="doc-kicker">题面草稿 · 最后编辑 2 分钟前</div><h2>星轨之间</h2><p>夜空中有 <em>n</em> 座空间站，由 <em>m</em> 条双向航道连接。每条航道都有一个非负的通行时间。</p><p>你从编号为 1 的空间站出发，希望找到前往每座空间站的最短航行时间。</p><h3>输入格式</h3><p>第一行包含两个整数 <em>n</em> 和 <em>m</em>。</p><div className="sample-block"><span>样例输入</span><pre>4 4{`\n`}1 2 3{`\n`}2 3 2{`\n`}1 3 8{`\n`}3 4 1</pre></div></article></div></div> : <div className="tests-layout"><div className="tests-toolbar"><div className="filter-tabs"><button className="active">全部 <b>36</b></button><button>通过 <b className="green">32</b></button><button>待运行 <b>3</b></button><button>失败 <b className="red">1</b></button></div><button className="ghost-button" onClick={runTests}><Activity size={14} />{running ? '运行中…' : '运行全部'}</button></div><div className="test-list">{tests.map(test => <div className={`test-row ${test.state}`} key={test.id}><span className="test-status">{test.state === 'passed' ? <Check size={13} /> : test.state === 'failed' ? <X size={13} /> : <CircleDot size={11} />}</span><span className="test-id">{test.id}</span><span className="test-group">{test.group}</span><span className="test-source">生成器 · seed {test.id}</span><span className="test-time">{test.time}</span><ChevronRight size={14} /></div>)}</div></div>}
            <div className="preview-statusbar"><span><GitBranch size={12} />main <span className="status-pip" />保存完成</span><span>测试点 36 <span className="status-separator" />C++ <span className="status-separator" />UTF-8</span></div>
          </section>

          {agentOpen && <aside className="preview-agent"><div className="agent-header"><div><span className="eyebrow">CONTEXT PANEL</span><strong><Bot size={15} />Agent</strong></div><button className="icon-button" aria-label="关闭 Agent" onClick={() => setAgentOpen(false)}><X size={15} /></button></div><div className="agent-context"><span className="agent-orb"><Zap size={13} /></span><div><strong>题面审校</strong><span>正在查看 statement.md</span></div><span className="agent-live" /></div><div className="agent-stream"><div className="agent-message"><div className="message-meta"><span className="message-dot" />审校 Agent <time>刚刚</time></div><p>我发现“最短航行时间”的定义还可以更明确：建议补充不可达节点的输出规则。</p><button className="diff-card"><span className="diff-label">建议修改 · 2 行</span><span className="diff-line removed">− 如果无法到达，输出 -1。</span><span className="diff-line added">+ 如果空间站不可达，输出 -1。</span><span className="diff-actions"><span>查看差异</span><ChevronRight size={13} /></span></button></div><div className="agent-message subtle"><div className="message-meta"><span className="message-dot neutral" />系统 <time>1 分钟前</time></div><p>已读取题面、样例和当前测试配置。</p></div></div><div className="agent-composer"><div className="composer-placeholder">告诉 Agent 下一步做什么…</div><div className="composer-footer"><span><span className="permission-pip" />需要确认后执行命令</span><button className="send-button" aria-label="发送"><ChevronRight size={15} /></button></div></div></aside>}
        </div>
      </main>

      {commandOpen && <div className="command-overlay" onClick={() => setCommandOpen(false)}><div className="command-dialog" onClick={event => event.stopPropagation()}><div className="command-input"><Search size={16} /><input autoFocus placeholder="搜索命令或题目…" /><kbd>ESC</kbd></div><div className="command-section-label">最近使用</div><button className="command-item"><Play size={15} /><span>运行当前测试</span><kbd>⌘ ↵</kbd></button><button className="command-item"><FileText size={15} /><span>打开题面</span><kbd>⌘ 1</kbd></button><button className="command-item"><Bot size={15} /><span>打开 Agent 面板</span><kbd>⌘ 0</kbd></button></div></div>}
    </div>
  )
}
