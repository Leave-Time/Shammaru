import { useState } from 'react'
import { CheckCircle2, CircleDashed, FlaskConical, Play, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table'
import type { Problem } from '../workspace/model'

export function TestsPage({ problem }: { problem: Problem }) {
  const [ran,setRan]=useState(false)
  const [page,setPage]=useState(0)
  const [large,setLarge]=useState(false)
  const count=large?10020:problem.count
  const rows=Array.from({length:Math.min(20,count-page*20)},(_,i)=>page*20+i)
  return <div className="content-scroll"><div className="page-toolbar"><div><h2>测试数据</h2><p className="muted">按测试组组织 · 全部通过才视为通过</p></div><Button onClick={()=>setRan(true)}><Play data-icon="inline-start"/>演示运行</Button></div><div className="demo-banner"><FlaskConical size={15}/>这是交互演示，不执行程序，结果不能用于正式验证。<Button size="xs" variant="outline" onClick={()=>{setLarge(v=>!v);setPage(0)}}>{large?'恢复示例':'预览 10,000+ 测试点'}</Button></div><div className="test-summary"><div><strong>{count.toLocaleString()}</strong><span>测试点</span></div><div><strong>{ran?count-Math.floor(count/7):'—'}</strong><span>通过（模拟）</span></div><div><strong>{ran?Math.floor(count/7):'—'}</strong><span>未通过（模拟）</span></div><div><strong>3</strong><span>测试组</span></div></div><Table><TableHeader><TableRow><TableHead>测试点</TableHead><TableHead>分组</TableHead><TableHead>来源</TableHead><TableHead>结果</TableHead><TableHead>耗时</TableHead></TableRow></TableHeader><TableBody>{rows.map(i=><TableRow key={i}><TableCell className="mono">{String(i+1).padStart(3,'0')}.in</TableCell><TableCell>{['基础数据','边界条件','随机数据'][i%3]}</TableCell><TableCell className="muted">{i%3===0?'手写数据':`generator · seed ${1042+i}`}</TableCell><TableCell>{!ran?<span className="result muted"><CircleDashed/>未运行</span>:(i+1)%7===0?<span className="result failed"><XCircle/>未通过 · WA</span>:<span className="result passed"><CheckCircle2/>通过</span>}</TableCell><TableCell className="mono muted">{ran?`${12+i%90} ms`:'—'}</TableCell></TableRow>)}</TableBody></Table><div className="pagination"><span className="muted">{page*20+1}–{Math.min((page+1)*20,count)} / {count.toLocaleString()} 个测试点</span><Button variant="outline" size="sm" disabled={page===0} onClick={()=>setPage(p=>p-1)}>上一页</Button><Button variant="outline" size="sm" disabled={(page+1)*20>=count} onClick={()=>setPage(p=>p+1)}>下一页</Button></div><div className="subtask-note"><Badge variant="outline">子任务</Badge><span>基础测试 → 边界验证 → 完整测试</span><p className="muted">前置子任务通过后依赖才满足。初版不包含分值或总分。</p></div></div>
}
