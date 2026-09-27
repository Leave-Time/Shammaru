import { useState } from 'react'
import { CheckCircle2, CircleDashed, FlaskConical, Play, Plus, Trash2, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table'
import type { Problem, TestCase } from '../workspace/model'

export function TestsPage({ problem, update }: { problem: Problem; update: (changes: Partial<Problem>) => void }) {
  const [ran,setRan]=useState(false)
  const [page,setPage]=useState(0)
  const [large,setLarge]=useState(false)
  const [showForm,setShowForm]=useState(false)
  const [group,setGroup]=useState('基础数据')
  const [source,setSource]=useState<TestCase['source']>('手写数据')
  const [input,setInput]=useState('')
  const [expected,setExpected]=useState('')
  const tests=problem.tests ?? []
  const groups=Array.from(new Set(['基础数据','边界条件','随机数据',...tests.map(test=>test.group)]))
  const storedCount=tests.length
  const count=large?10020:storedCount||problem.count
  const rows=storedCount&&!large?tests.slice(page*20,(page+1)*20).map((test,index)=>({index:page*20+index,test})):Array.from({length:Math.min(20,count-page*20)},(_,i)=>({index:page*20+i,test:null}))
  function addTest(){
    if(!input.trim()) return
    const next:TestCase={id:crypto.randomUUID(),group,source,input,expected}
    update({tests:[...tests,next],count:tests.length+1});setInput('');setExpected('');setShowForm(false);setPage(Math.floor(tests.length/20))
  }
  function removeTest(id:string){const next=tests.filter(test=>test.id!==id);update({tests:next,count:next.length})}
  return <div className="content-scroll"><div className="page-toolbar"><div><h2>测试数据</h2><p className="muted">按测试组组织 · 全部通过才视为通过</p></div><div className="flex gap-2"><Button variant="outline" onClick={()=>setShowForm(v=>!v)}><Plus data-icon="inline-start"/>新建测试点</Button><Button onClick={()=>setRan(true)}><Play data-icon="inline-start"/>运行检查</Button></div></div><div className="demo-banner"><FlaskConical size={15}/>尚未配置运行环境。当前页面用于管理测试数据，运行结果会在工具链可用后显示。<Button size="xs" variant="outline" onClick={()=>{setLarge(v=>!v);setPage(0)}}>{large?'恢复示例':'预览 10,000+ 测试点'}</Button></div>{showForm&&<section className="test-editor"><div className="test-editor-head"><h2>新建测试点</h2><Badge variant="outline">自动保存</Badge></div><div className="test-editor-fields"><NativeSelect aria-label="测试组" value={group} onChange={e=>setGroup(e.target.value)}>{groups.map(item=><NativeSelectOption key={item}>{item}</NativeSelectOption>)}</NativeSelect><NativeSelect aria-label="测试数据来源" value={source} onChange={e=>setSource(e.target.value as TestCase['source'])}><NativeSelectOption value="手写数据">手写数据</NativeSelectOption><NativeSelectOption value="生成器">生成器</NativeSelectOption></NativeSelect><Input aria-label="测试组名称" value={group} onChange={e=>setGroup(e.target.value)} placeholder="测试组名称"/></div><div className="test-editor-grid"><Textarea aria-label="测试输入" value={input} onChange={e=>setInput(e.target.value)} placeholder="输入数据"/><Textarea aria-label="期望输出" value={expected} onChange={e=>setExpected(e.target.value)} placeholder="期望输出（可留空）"/></div><div className="test-editor-actions"><span className="muted">生成器接口将在本地工具链接入后启用。</span><Button disabled={!input.trim()} onClick={addTest}><Plus data-icon="inline-start"/>添加测试点</Button></div></section>}<div className="test-summary"><div><strong>{count.toLocaleString()}</strong><span>测试点</span></div><div><strong>{ran?count-Math.floor(count/7):'—'}</strong><span>通过</span></div><div><strong>{ran?Math.floor(count/7):'—'}</strong><span>未通过</span></div><div><strong>{groups.length}</strong><span>测试组</span></div></div><Table><TableHeader><TableRow><TableHead>测试点</TableHead><TableHead>分组</TableHead><TableHead>来源</TableHead><TableHead>结果</TableHead><TableHead>耗时</TableHead><TableHead>操作</TableHead></TableRow></TableHeader><TableBody>{rows.map(({index,test})=><TableRow key={test?.id??index}><TableCell className="mono">{String(index+1).padStart(3,'0')}.in</TableCell><TableCell>{test?.group??['基础数据','边界条件','随机数据'][index%3]}</TableCell><TableCell className="muted">{test?.source??(index%3===0?'手写数据':`generator · seed ${1042+index}`)}</TableCell><TableCell>{!ran?<span className="result muted"><CircleDashed/>未运行</span>:(index+1)%7===0?<span className="result failed"><XCircle/>未通过 · WA</span>:<span className="result passed"><CheckCircle2/>通过</span>}</TableCell><TableCell className="mono muted">{ran?`${12+index%90} ms`:'—'}</TableCell><TableCell>{test&&<Button variant="ghost" size="icon-sm" aria-label={`删除第${index+1}个测试点`} onClick={()=>removeTest(test.id)}><Trash2/></Button>}</TableCell></TableRow>)}</TableBody></Table><div className="pagination"><span className="muted">{count?`${page*20+1}–${Math.min((page+1)*20,count)} / ${count.toLocaleString()} 个测试点`:'暂无测试点'}</span><Button variant="outline" size="sm" disabled={page===0} onClick={()=>setPage(p=>p-1)}>上一页</Button><Button variant="outline" size="sm" disabled={(page+1)*20>=count} onClick={()=>setPage(p=>p+1)}>下一页</Button></div><div className="subtask-note"><Badge variant="outline">子任务</Badge><span>基础测试 → 边界验证 → 完整测试</span><p className="muted">前置子任务通过后依赖才满足。初版不包含分值或总分。</p></div></div>
}
