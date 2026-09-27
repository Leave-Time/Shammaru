import { lazy, Suspense, useState } from 'react'
import { ArrowUp, Check, CircleDashed, FileText, Sparkles, Terminal, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import type { Problem } from '../workspace/model'

const CodeEditor = lazy(() => import('../editor/CodeEditor'))

export function AgentPanel({ problem, dark, accept, close }: { problem: Problem | undefined; dark: boolean; accept: (id: string, base: string, next: string) => void; close: () => void }) {
  const [prompt, setPrompt] = useState('')
  const [proposal, setProposal] = useState<{ id: string; base: string; next: string; prompt: string } | null>(null)
  const [done, setDone] = useState('')
  const [taskState, setTaskState] = useState<'idle' | 'running' | 'approval' | 'done'>('idle')
  function propose(text: string) {
    if (!problem) return
    setTaskState('running')
    window.setTimeout(() => {
      const base = problem.statements['zh-CN'] || ''
      setProposal({ id: problem.id, base, next: `${base}\n\n## 边界情况说明\n\n请考虑单个节点、不可达节点以及答案超出 32 位整数范围的情况。`, prompt: text })
      setPrompt(''); setDone(''); setTaskState('approval')
    }, 350)
  }
  return <aside className="agent-panel">
    <header><span><Sparkles size={16} />AI 协作</span><Button aria-label="关闭 AI 面板" variant="ghost" size="icon-xs" onClick={close}><X /></Button></header>
    <div className="agent-context"><FileText size={13} /><span className="truncate">{problem?.title ?? '项目工作区'}</span><Badge variant="outline">未配置</Badge></div>
    <div className="agent-conversation"><div className="assistant-avatar"><Sparkles size={20} /></div><h2>一起打磨这道题</h2><p className="muted">从题面审校到边界数据，<br />让每一个想法更进一步。</p>
      <div className="agent-task-status"><span>{taskState === 'running' ? <CircleDashed /> : taskState === 'approval' || taskState === 'done' ? <Check /> : <Sparkles />}</span><div><strong>{taskState === 'running' ? '任务运行中' : taskState === 'approval' ? '等待修改确认' : taskState === 'done' ? '任务已完成' : '等待分配任务'}</strong><small>审校 Agent · 当前题目</small></div></div>
      <div className="agent-suggestions">{['检查题面的边界条件', '设计一组极限测试数据', '审查参考实现的复杂度'].map(item => <Button variant="outline" key={item} disabled={!problem || taskState === 'running'} onClick={() => propose(item)}>{item}<ArrowUp size={13} /></Button>)}</div>
      <div className="agent-disclaimer">尚未配置模型服务。当前建议用于熟悉审批流程，配置模型后将由模型生成内容。</div>
      {proposal && <><div className="user-message">{proposal.prompt}</div><div className="assistant-message"><span><Sparkles size={13} />审校 Agent</span><p>建议补充边界情况说明。请审阅修改后决定是否应用。</p><div className="diff-preview"><Suspense fallback={<p>加载差异视图…</p>}><CodeEditor value={proposal.next} original={proposal.base} dark={dark} /></Suspense></div><div className="flex gap-2 mt-3"><Button size="sm" onClick={() => { accept(proposal.id, proposal.base, proposal.next); setProposal(null); setTaskState('done') }}><Check data-icon="inline-start" />接受修改</Button><Button size="sm" variant="outline" onClick={() => { setProposal(null); setDone('已拒绝，题面未修改。'); setTaskState('done') }}>拒绝</Button></div></div></>}
      {done && <p className="muted">{done}</p>}
    </div>
    <div className="agent-composer"><Textarea aria-label="给 Agent 的任务" placeholder="描述你的想法，或分配一个任务…" value={prompt} onChange={event => setPrompt(event.target.value)} /><div><span>审校 Agent <small>· 需先配置模型</small></span><Button size="icon-sm" aria-label="发送任务" disabled={!prompt.trim() || !problem || taskState === 'running'} onClick={() => propose(prompt)}><ArrowUp /></Button></div></div>
    <footer><Terminal size={12} />修改需确认 · 命令执行需用户批准</footer>
  </aside>
}
