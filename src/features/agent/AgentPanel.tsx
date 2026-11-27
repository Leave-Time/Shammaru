import { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { ArrowLeft, ArrowUp, Check, FileText, FolderTree, LoaderCircle, Maximize2, Minimize2, Plus, Search, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import type { AgentConversation, AgentMessage, Problem } from '../workspace/model'

import { useModelSettings, type ThinkingLevel } from './modelSettings'
import { ModelPicker } from './ModelPicker'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export type { AgentConversation, AgentMessage } from '../workspace/model'
export type AgentPanelProps = {
  problem: Problem | undefined
  projectFolder?: string
  projectName: string
  dark: boolean
  accept: (id: string, base: string, next: string) => void
  conversations?: AgentConversation[]
  activeConversationId?: string
  onNewConversation?: () => void
  onSelectConversation?: (id: string) => void
  onConversationUpdate?: (conversation: AgentConversation) => void
  onAutoName?: (conversationId: string, firstMessage: string) => void
}

function AgentMarkdown({ content }: { content: string }) {
  return <div className="agent-markdown"><ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown></div>
}

export function AgentPanel({ problem, projectFolder, projectName, dark, accept, conversations, activeConversationId, onNewConversation, onSelectConversation, onConversationUpdate, onAutoName }: AgentPanelProps) {
  void dark
  const [settings, updateSettings] = useModelSettings()
  const [hasCredentials, setHasCredentials] = useState(false)
  const [task, setTask] = useState('')
  const [message, setMessage] = useState('')
  const [proposal, setProposal] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [view, setView] = useState<'conversation' | 'history'>('conversation')
  const [expanded, setExpanded] = useState(false)
  const [historyQuery, setHistoryQuery] = useState('')
  const fallbackId = 'default'
  const [fallbackConversation, setFallbackConversation] = useState<AgentConversation>(() => ({ id: fallbackId, title: '新对话', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), messages: [] }))
  const availableConversations = conversations?.length ? conversations : [fallbackConversation]
  const activeConversation = availableConversations.find(item => item.id === activeConversationId) ?? availableConversations[0]
  const activeId = activeConversation?.id ?? fallbackId
  useEffect(() => {
    const refresh = () => { void window.projectFiles?.credentialsStatus?.().then(setHasCredentials).catch(() => setHasCredentials(false)) }
    refresh()
    window.addEventListener('shammaru-credentials-changed', refresh)
    return () => window.removeEventListener('shammaru-credentials-changed', refresh)
  }, [])
  const ready = Boolean(hasCredentials && settings.endpoint && settings.model)
  async function ask(request = task) {
    if (!ready || !window.projectFiles?.askAgent || !request.trim()) return
    setBusy(true); setError(''); setMessage(''); setProposal(null)
    const now = new Date().toISOString()
    const userMessage: AgentMessage = { role: 'user', content: request.trim(), createdAt: now }
    if (activeConversation) {
      const nextMessages = [...activeConversation.messages, userMessage]
      const nextTitle = activeConversation.title === '新对话' ? request.trim().slice(0, 28) : activeConversation.title
      const nextConversation = { ...activeConversation, title: nextTitle || '新对话', updatedAt: now, messages: nextMessages }
      if (conversations) onConversationUpdate?.(nextConversation)
      else setFallbackConversation(nextConversation)
      if (activeConversation.messages.length === 0) onAutoName?.(activeId, request.trim())
    }
    try {
      const context = { projectName, ...(problem ? { title: problem.title, kind: problem.kind, statement: problem.statements['zh-CN'] || '', sampleInput: problem.sampleIn, sampleOutput: problem.sampleOut, tags: problem.tags } : {}), customInstructions: settings.prompt, thinking: settings.thinking }
      const result = await window.projectFiles.askAgent(settings.endpoint, settings.model, request, context, projectFolder)
      setMessage(result.message); setProposal(result.proposedStatement)
      if (activeConversation) {
        const assistantMessage: AgentMessage = { role: 'assistant', content: result.message, createdAt: new Date().toISOString() }
        const nextConversation = { ...activeConversation, updatedAt: new Date().toISOString(), messages: [...activeConversation.messages, userMessage, assistantMessage] }
        if (conversations) onConversationUpdate?.(nextConversation)
        else setFallbackConversation(nextConversation)
      }
    } catch (reason) { setError(reason instanceof Error ? reason.message : 'Agent 请求失败。') }
    finally { setBusy(false) }
  }
  const suggestions = ['检查题面的边界条件', '设计一组极限测试数据', '审查参考实现的复杂度']
  const filteredConversations = availableConversations.filter(item => `${item.title} ${item.messages.map(message => message.content).join(' ')}`.toLowerCase().includes(historyQuery.trim().toLowerCase()))
  return <aside className={`agent-panel${expanded ? ' is-expanded' : ''}`}>
    <header><span><span className="agent-eyebrow">{view === 'history' ? 'CONVERSATION HISTORY' : 'CONTEXT PANEL'}</span><strong>{view === 'history' ? '历史对话' : <><Sparkles size={15} />Agent</>}</strong></span><div className="agent-header-actions"><Button aria-label={view === 'history' ? '返回当前对话' : '打开历史对话'} title={view === 'history' ? '返回当前对话' : '打开历史对话'} variant="ghost" size="icon-xs" onClick={() => setView(view === 'history' ? 'conversation' : 'history')}><ArrowLeft /></Button><Button aria-label={expanded ? '缩小 Agent 面板' : '扩大 Agent 面板'} title={expanded ? '缩小' : '扩大'} variant="ghost" size="icon-xs" onClick={() => setExpanded(value => !value)}>{expanded ? <Minimize2 /> : <Maximize2 />}</Button></div></header>
    {view === 'history' ? <div className="agent-history-view"><div className="agent-history-toolbar"><div className="agent-history-search"><Search size={14} /><input aria-label="搜索历史对话" value={historyQuery} onChange={event => setHistoryQuery(event.target.value)} placeholder="搜索对话…" /></div><Button size="sm" onClick={() => { setMessage(''); setProposal(null); onNewConversation?.(); setView('conversation') }}><Plus data-icon="inline-start"/>新建对话</Button></div><div className="agent-history-list">{filteredConversations.length ? filteredConversations.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map(item => <button className="agent-history-row" key={item.id} onClick={() => { onSelectConversation?.(item.id); setView('conversation') }}><span><strong>{item.title || '新对话'}</strong><small>{item.messages.length} 条消息 · {new Date(item.updatedAt).toLocaleString()}</small></span><ArrowUp size={14} /></button>) : <div className="agent-history-empty">没有匹配的对话</div>}</div></div> : <>
    <div className="agent-context"><span className="agent-context-icon">{projectFolder ? <FolderTree size={13} /> : <FileText size={13} />}</span><span className="truncate"><strong>{problem?.title ?? projectName}</strong><small>{projectFolder ? '项目文件可读写' : problem ? '当前题目上下文' : '浏览器草稿工作区'}</small></span><Badge variant={ready ? 'secondary' : 'outline'}>{ready ? '已连接' : '未配置模型'}</Badge></div>
    <div className="agent-conversation"><div className="assistant-avatar"><Sparkles size={20} /></div><h2>{activeConversation?.title || '一起打磨这道题'}</h2><p className="muted">Agent 会先分析当前题目，再把修改建议交给你确认。</p>
      {activeConversation?.messages.map((item, index) => item.role === 'user' ? <div className="user-message" key={`${activeId}-${index}`}>{item.content}</div> : <div className="assistant-message" key={`${activeId}-${index}`}><span><Sparkles />Agent 回复</span><AgentMarkdown content={item.content} /></div>)}
      {!ready && <div className="agent-task-status"><span><Sparkles /></span><div><strong>尚未连接模型</strong><small>请在工作区设置中保存 API Key、地址和模型名称</small></div><span className="agent-state-dot" /></div>}
      {message && activeConversation?.messages[activeConversation.messages.length - 1]?.content !== message && <div className="assistant-message"><span><Sparkles />Agent 回复</span><AgentMarkdown content={message} /></div>}
      {proposal && problem && <div className="agent-proposal"><div className="agent-proposal-head"><strong>题面修改建议</strong><Badge variant="outline">待确认</Badge></div><Textarea value={proposal} onChange={event => setProposal(event.target.value)} /><div className="flex gap-2 justify-end"><Button size="sm" variant="outline" onClick={() => setProposal(null)}>拒绝</Button><Button size="sm" onClick={() => { accept(problem.id, problem.statements['zh-CN'] || '', proposal); setProposal(null) }}><Check data-icon="inline-start" />接受修改</Button></div></div>}
      {error && <p className="field-help" role="alert">{error}</p>}
      <div className="agent-suggestions">{suggestions.map(item => <Button variant="outline" key={item} disabled={!ready || busy} onClick={() => void ask(item)}>{item}<ArrowUp data-icon="inline-end" /></Button>)}</div>
    </div>
    <div className="agent-composer"><Textarea aria-label="描述 Agent 任务" disabled={!ready || busy} value={task} onChange={event => setTask(event.target.value)} placeholder={ready ? '描述要审校或完善的部分…' : '配置模型后即可提交任务'} /><div><span>{busy ? <><LoaderCircle className="animate-spin" data-icon="inline-start" />处理中…</> : <>审校 Agent <small>· 修改需确认</small></>}</span><div className="agent-composer-actions"><ModelPicker variant="list" endpoint={settings.endpoint} model={settings.model} change={model => updateSettings({ model })} /><Select value={settings.thinking} onValueChange={value => updateSettings({ thinking: value as ThinkingLevel })} disabled={busy}><SelectTrigger aria-label="设置思考强度" size="sm"><SelectValue>{settings.thinking === 'low' ? '快速思考' : settings.thinking === 'high' ? '深度思考' : '标准思考'}</SelectValue></SelectTrigger><SelectContent align="end"><SelectGroup><SelectItem value="low">快速思考</SelectItem><SelectItem value="medium">标准思考</SelectItem><SelectItem value="high">深度思考</SelectItem></SelectGroup></SelectContent></Select><Button size="icon-sm" aria-label="发送任务" disabled={!ready || busy || !task.trim()} onClick={() => void ask()}><ArrowUp /></Button></div></div></div>
    <footer><FolderTree size={12} />{projectFolder ? '可读取、创建和修改当前项目文件' : '草稿模式仅提供题目上下文'}</footer></>}
  </aside>
}
