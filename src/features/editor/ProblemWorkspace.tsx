import { lazy, Suspense, useState } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Check, Code2, Columns2, Eye, FileCode2, FileText, FlaskConical, Languages, Play, Plus, Settings2, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import type { CodeResource, Problem, Section } from '../workspace/model'
import { TestsPage } from '../testing/TestsPage'
const CodeEditor = lazy(() => import('./CodeEditor'))

export function ProblemWorkspace({ problem, update, dark, section, setSection, notice }: { problem: Problem; update: (changes: Partial<Problem>) => void; dark: boolean; section: Section; setSection: (s: Section) => void; notice: (s: string) => void }) {
  const [locale, setLocale] = useState('zh-CN')
  const [view, setView] = useState('preview')
  const [resourceId,setResourceId]=useState('main')
  const resources=problem.resources ?? [{id:'main',role:'参考实现',path:'solutions/main.cpp',language:'C++' as const,content:problem.code}]
  const resource=resources.find(item=>item.id===resourceId) ?? resources[0]
  function updateResource(changes:Partial<CodeResource>){
    const next=resources.map(item=>item.id===resource.id?{...item,...changes}:item)
    update({resources:next,code:next.find(item=>item.id==='main')?.content ?? problem.code})
  }
  const text = problem.statements[locale] ?? ''
  return <>
    <div className="problem-heading"><div><div className="eyeline"><span>题目 / {problem.slug}</span><Badge variant="outline">{problem.kind}</Badge></div><h1>{problem.title}</h1><div className="problem-meta"><span>{problem.time} ms</span><span>{problem.memory} MB</span><span>{Object.keys(problem.statements).length} 种语言</span><span className="meta-divider"/>{problem.tags.map(tag=><Badge variant="secondary" key={tag}>{tag}</Badge>)}</div></div><Button variant="outline" onClick={()=>{setSection('tests'); notice('运行页已打开：当前仅提供明确标注的演示评测。')}}><Play data-icon="inline-start"/>运行检查</Button></div>
    <Tabs value={section} onValueChange={value=>setSection(value as Section)} className="section-tabs"><TabsList variant="line">{([['statement','题面',FileText],['solutions','代码资源',Code2],['tests','测试数据',FlaskConical],['metadata','题目配置',Settings2]] as const).map(([id,label,Icon])=><TabsTrigger key={id} value={id}><Icon data-icon="inline-start"/>{label}{id==='tests' && <span className="tab-count">{problem.count}</span>}</TabsTrigger>)}</TabsList></Tabs>
    {section === 'statement' && <div className="statement-workspace"><div className="editor-toolbar"><div className="flex items-center gap-2"><Languages size={15}/><NativeSelect aria-label="题面语言" value={locale} onChange={e=>setLocale(e.target.value)}><NativeSelectOption value="zh-CN">简体中文</NativeSelectOption><NativeSelectOption value="en">English</NativeSelectOption></NativeSelect><span className="muted text-xs">{problem.format}</span></div><Tabs value={view} onValueChange={v=>setView(v as string)}><TabsList><TabsTrigger value="source"><Code2/>源码</TabsTrigger><TabsTrigger value="split"><Columns2/>分屏</TabsTrigger><TabsTrigger value="preview"><Eye/>预览</TabsTrigger></TabsList></Tabs></div>
      <div className={`document-surface ${view === 'split' ? 'split-document' : ''}`}>
        {view!=='preview' && <div className="monaco-pane"><Suspense fallback={<p className="p-6 muted">加载编辑器…</p>}><CodeEditor dark={dark} value={text} onChange={v=>update({statements:{...problem.statements,[locale]:v}})}/></Suspense></div>}
        {view!=='source' && <article className="statement-preview"><div className="document-title"><span>题面预览</span><span>{locale==='zh-CN'?'简体中文':'English'} · {problem.format}</span></div>{text ? <Markdown remarkPlugins={[remarkGfm]}>{text}</Markdown> : <p>此语言暂无题面。切换到源码开始编写。</p>}<h2>{locale==='zh-CN'?'样例':'Example'}</h2><div className="samples"><div><header>输入</header><pre>{problem.sampleIn}</pre></div><div><header>输出</header><pre>{problem.sampleOut}</pre></div></div><p className="sample-note">样例由共享数据自动插入，各语言使用同一份输入输出。</p></article>}
      </div><div className="editor-foot"><span><Check size={12}/>草稿自动保存至当前浏览器</span><span>UTF-8 · {text.length} 字符</span></div></div>}
    {section==='solutions' && <div className="code-workspace"><div className="editor-toolbar"><div className="resource-tabs">{resources.map(item=><Button key={item.id} size="sm" variant={item.id===resource.id?'secondary':'ghost'} onClick={()=>setResourceId(item.id)}><FileCode2 data-icon="inline-start"/>{item.role}</Button>)}<Button size="icon-sm" variant="ghost" aria-label="添加代码资源" onClick={()=>{const id=crypto.randomUUID();const next:CodeResource={id,role:problem.kind==='交互题'?'interactor':problem.kind==='通信题'?'manager':problem.kind==='函数接口题'?'grader':'checker',path:'tools/resource.cpp',language:'C++',content:'// 在此编写资源程序\n'};update({resources:[...resources,next]});setResourceId(id)}}><Plus/></Button></div><Button variant="ghost" size="icon-sm" aria-label="删除当前代码资源" disabled={resources.length<=1} onClick={()=>{const next=resources.filter(item=>item.id!==resource.id);update({resources:next});setResourceId(next[0].id)}}><Trash2/></Button></div><div className="resource-note">{problem.kind==='传统题' ? '资源角色：参考实现、候选解、生成器、validator、checker' : problem.kind==='交互题' ? '交互题资源：interactor、隐藏实例、参考交互程序' : problem.kind==='函数接口题' ? '函数接口资源：grader、接口声明、参考函数实现' : '通信题资源：manager、角色程序、通信协议'} · 当前仅编辑资源，不执行程序。</div><div className="monaco-pane"><Suspense fallback={<p>加载编辑器…</p>}><CodeEditor dark={dark} value={resource.content} onChange={content=>updateResource({content})} language={resource.language==='C++'?'cpp':resource.language.toLowerCase()}/></Suspense></div></div>}
    {section==='tests' && <TestsPage key={problem.id} problem={problem} update={update}/>} 
    {section==='metadata' && <div className="content-scroll"><div className="settings-content"><h2>基本信息</h2><p className="muted">配置在不同语言题面之间共享。</p><FieldGroup><Field><FieldLabel htmlFor="title">题目标题</FieldLabel><Input id="title" value={problem.title} onChange={e=>update({title:e.target.value})}/></Field><Field><FieldLabel htmlFor="time">时间限制（ms）</FieldLabel><Input id="time" type="number" min={1} value={problem.time} onChange={e=>update({time:Math.max(1,Number(e.target.value))})}/></Field><Field><FieldLabel htmlFor="memory">内存限制（MB）</FieldLabel><Input id="memory" type="number" min={1} value={problem.memory} onChange={e=>update({memory:Math.max(1,Number(e.target.value))})}/></Field><Field><FieldLabel htmlFor="sample-in">样例输入</FieldLabel><Textarea id="sample-in" value={problem.sampleIn} onChange={e=>update({sampleIn:e.target.value})}/></Field><Field><FieldLabel htmlFor="sample-out">样例输出</FieldLabel><Textarea id="sample-out" value={problem.sampleOut} onChange={e=>update({sampleOut:e.target.value})}/></Field></FieldGroup></div></div>}
  </>
}
