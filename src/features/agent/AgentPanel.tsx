import { useEffect, useState } from 'react'
import { ArrowUp, Check, FileText, LoaderCircle, Sparkles, Terminal, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import type { Problem } from '../workspace/model'

import { useModelSettings } from './modelSettings'
import { ModelPicker } from './ModelPicker'

export function AgentPanel({ problem, dark, accept, close }: { problem: Problem | undefined; dark: boolean; accept: (id: string, base: string, next: string) => void; close: () => void }) {
  void dark
  const [settings, updateSettings] = useModelSettings()
  const [hasCredentials, setHasCredentials] = useState(false)
  const [task, setTask] = useState('')
  const [message, setMessage] = useState('')
  const [proposal, setProposal] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  useEffect(() => {
    const refresh = () => { void window.projectFiles?.credentialsStatus?.().then(setHasCredentials).catch(() => setHasCredentials(false)) }
    refresh()
    window.addEventListener('shammaru-credentials-changed', refresh)
    return () => window.removeEventListener('shammaru-credentials-changed', refresh)
  }, [])
  const ready = Boolean(hasCredentials && settings.endpoint && settings.model && problem)
  async function ask(request = task) {
    if (!ready || !problem || !window.projectFiles?.askAgent || !request.trim()) return
    setBusy(true); setError(''); setMessage(''); setProposal(null)
    try {
      const result = await window.projectFiles.askAgent(settings.endpoint, settings.model, request, { title: problem.title, kind: problem.kind, statement: problem.statements['zh-CN'] || '', sampleInput: problem.sampleIn, sampleOutput: problem.sampleOut, tags: problem.tags, customInstructions: settings.prompt })
      setMessage(result.message); setProposal(result.proposedStatement)
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Agent 请求失败。') }
    finally { setBusy(false) }
  }
  const suggestions = ['检查题面的边界条件', '设计一组极限测试数据', '审查参考实现的复杂度']
  return <aside className="agent-panel">
    <header><span><Sparkles size={16} />AI 协作</span><Button aria-label="关闭 AI 面板" variant="ghost" size="icon-xs" onClick={close}><X /></Button></header>
    <div className="agent-context"><FileText size={13} /><span className="truncate">{problem?.title ?? '项目工作区'}</span><Badge variant={ready ? 'secondary' : 'outline'}>{ready ? '已连接' : '未配置模型'}</Badge></div>
    <div className="agent-conversation"><ModelPicker endpoint={settings.endpoint} model={settings.model} change={model => updateSettings({ model })} /><p className="muted">切换模型用于下一次发送，正在进行的请求继续使用原模型。</p><div className="assistant-avatar"><Sparkles size={20} /></div><h2>一起打磨这道题</h2><p className="muted">Agent 会先分析当前题目，再把修改建议交给你确认。</p>
      {!ready && <div className="agent-task-status"><span><Sparkles /></span><div><strong>尚未连接模型</strong><small>请在工作区设置中保存 API Key、地址和模型名称</small></div></div>}
      {message && <div className="assistant-message"><span><Sparkles />Agent 回复</span><p>{message}</p></div>}
      {proposal && problem && <div className="agent-proposal"><div className="agent-proposal-head"><strong>题面修改建议</strong><Badge variant="outline">待确认</Badge></div><Textarea value={proposal} onChange={event => setProposal(event.target.value)} /><div className="flex gap-2 justify-end"><Button size="sm" variant="outline" onClick={() => setProposal(null)}>拒绝</Button><Button size="sm" onClick={() => { accept(problem.id, problem.statements['zh-CN'] || '', proposal); setProposal(null) }}><Check data-icon="inline-start" />接受修改</Button></div></div>}
      {error && <p className="field-help" role="alert">{error}</p>}
      <div className="agent-suggestions">{suggestions.map(item => <Button variant="outline" key={item} disabled={!ready || busy} onClick={() => void ask(item)}>{item}<ArrowUp data-icon="inline-end" /></Button>)}</div>
    </div>
    <div className="agent-composer"><Textarea aria-label="描述 Agent 任务" disabled={!ready || busy} value={task} onChange={event => setTask(event.target.value)} placeholder={ready ? '描述要审校或完善的部分…' : '配置模型后即可提交任务'} /><div><span>{busy ? <><LoaderCircle className="animate-spin" data-icon="inline-start" />处理中…</> : <>审校 Agent <small>· 修改需确认</small></>}</span><Button size="icon-sm" aria-label="发送任务" disabled={!ready || busy || !task.trim()} onClick={() => void ask()}><ArrowUp /></Button></div></div>
    <footer><Terminal size={12} />Agent 不会静默修改文件 · 命令执行需用户批准</footer>
  </aside>
}
