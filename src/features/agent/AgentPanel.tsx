import { ArrowUp, FileText, Sparkles, Terminal, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import type { Problem } from '../workspace/model'

export function AgentPanel({ problem, dark, accept, close }: { problem: Problem | undefined; dark: boolean; accept: (id: string, base: string, next: string) => void; close: () => void }) {
  void dark
  void accept
  return <aside className="agent-panel">
    <header><span><Sparkles size={16} />AI 协作</span><Button aria-label="关闭 AI 面板" variant="ghost" size="icon-xs" onClick={close}><X /></Button></header>
    <div className="agent-context"><FileText size={13} /><span className="truncate">{problem?.title ?? '项目工作区'}</span><Badge variant="outline">未配置模型</Badge></div>
    <div className="agent-conversation"><div className="assistant-avatar"><Sparkles size={20} /></div><h2>一起打磨这道题</h2><p className="muted">从题面审校到边界数据，<br />让每一个想法更进一步。</p>
      <div className="agent-task-status"><span><Sparkles /></span><div><strong>尚未连接模型</strong><small>配置模型凭据后即可分配审校与出题任务</small></div></div>
      <div className="agent-suggestions">{['检查题面的边界条件', '设计一组极限测试数据', '审查参考实现的复杂度'].map(item => <Button variant="outline" key={item} disabled>{item}<ArrowUp size={13} /></Button>)}</div>
      <div className="agent-disclaimer">在工作区设置中配置模型服务后，即可向 Agent 提交任务并审阅修改差异。</div>
    </div>
    <div className="agent-composer"><div className="agent-input-disabled">配置模型后即可描述任务，Agent 会先展示修改差异供你确认。</div><div><span>审校 Agent <small>· 需先配置模型</small></span><Button size="icon-sm" aria-label="发送任务" disabled><ArrowUp /></Button></div></div>
    <footer><Terminal size={12} />修改需确认 · 命令执行需用户批准</footer>
  </aside>
}
