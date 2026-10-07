import { lazy, Suspense, useState } from 'react'
import Markdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { ArrowLeft, Check, Code2, Columns2, ExternalLink, Eye, FileCode2, FileText, FlaskConical, Languages, Play, Plus, Settings2, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { getResourceRoles, type CodeResource, type ExpectedVerdict, type JudgeConfig, type Problem, type ResourceRole, type Section } from '../workspace/model'
import { TestsPage } from '../testing/TestsPage'
const CodeEditor = lazy(() => import('./CodeEditor'))

export function ProblemWorkspace({ problem, update, dark, section, setSection, notice, projectPath }: { problem: Problem; update: (changes: Partial<Problem>) => void; dark: boolean; section: Section; setSection: (s: Section) => void; notice: (s: string) => void; projectPath: string | null }) {
  const [locale, setLocale] = useState('zh-CN')
  const [view, setView] = useState('preview')
  const [resourceId,setResourceId]=useState<string | null>(null)
  const resources=problem.resources ?? [{id:'main',role:'参考实现',path:'solutions/main.cpp',language:'C++' as const,content:problem.code}]
  const resource=resources.find(item=>item.id===resourceId) ?? null
  const testCount = problem.tests?.length ?? 0
  function updateResource(changes:Partial<CodeResource>){
    if (!resource) return
    const merged = { ...resource, ...changes }
    if (merged.role !== '候选解') delete merged.expectedVerdict
    const next=resources.map(item=>item.id===resource.id?merged:item)
    const code = next.find(item=>item.id==='main')?.content ?? problem.code
    update({resources:next,code,...(code !== problem.code ? { tests: problem.tests?.map(test => ({ ...test, lastStatus: undefined, lastTimeMs: undefined, lastError: undefined })) } : {})})
  }
  const resourceRoles = getResourceRoles(problem.kind)
  function addResource() {
    const role = resourceRoles.find(item => item === '候选解' || !resources.some(resource => resource.role === item))
    if (!role) { notice('当前题型允许的资源角色已经配置完整。候选解可以继续添加。'); return }
    const id = crypto.randomUUID()
    const candidateIndex = resources.filter(resource => resource.role === '候选解').length + 1
    const fileName = role === '候选解' ? `candidate-${candidateIndex}` : role.replace(/[^A-Za-z0-9]+/g, '-').toLowerCase()
    const next: CodeResource = { id, role, path: `tools/${fileName}.cpp`, language: 'C++', content: '// 在此编写资源程序\n', ...(role === '候选解' ? { expectedVerdict: 'AC' } : {}) }
    update({ resources: [...resources, next] })
    setResourceId(id)
  }
  async function openResourceExternally() {
    if (!projectPath || !window.projectFiles?.openResource || !resource) {
      notice('外部打开仅适用于已打开的本地项目。')
      return
    }
    try {
      await window.projectFiles.openResource(projectPath, resource.path, resource.content)
      notice('已交给系统默认应用打开资源。')
    } catch (error) {
      notice(error instanceof Error ? `外部打开失败：${error.message}` : '外部打开失败。')
    }
  }
  const judgeMode: JudgeConfig['mode'] = problem.judge?.mode ?? (problem.kind === '交互题' ? 'interactive' : problem.kind === '通信题' ? 'communication' : problem.kind === '函数接口题' ? 'function' : 'default')
  function updateJudge(changes: Partial<JudgeConfig>) { update({ judge: { mode: judgeMode, ...problem.judge, ...changes } }) }
  const text = problem.statements[locale] ?? ''
  return <>
    <div className="problem-heading"><div><div className="eyeline"><span>题目 / {problem.slug}</span><Badge variant="outline">{problem.kind}</Badge></div><h1>{problem.title}</h1><div className="problem-meta"><span>{problem.time} ms</span><span>{problem.memory} MB</span><span>{Object.keys(problem.statements).length} 种语言</span><span className="meta-divider"/>{problem.tags.map(tag=><Badge variant="secondary" key={tag}>{tag}</Badge>)}</div></div><Button variant="outline" onClick={()=>{setSection('tests'); notice('已打开测试数据。添加测试点后，可确认运行本机 C++ 参考程序。')}}><Play data-icon="inline-start"/>运行测试</Button></div>
    <Tabs value={section} onValueChange={value=>setSection(value as Section)} className="section-tabs"><TabsList variant="line">{([['statement','题面',FileText],['solutions','代码资源',Code2],['tests','测试数据',FlaskConical],['metadata','题目配置',Settings2]] as const).map(([id,label,Icon])=><TabsTrigger key={id} value={id}><Icon data-icon="inline-start"/>{label}{id==='tests' && <span className="tab-count">{testCount}</span>}</TabsTrigger>)}</TabsList></Tabs>
    {section === 'statement' && <div className="statement-workspace"><div className="editor-toolbar"><div className="flex items-center gap-2"><Languages size={15}/><NativeSelect aria-label="题面语言" value={locale} onChange={e=>setLocale(e.target.value)}><NativeSelectOption value="zh-CN">简体中文</NativeSelectOption><NativeSelectOption value="en">English</NativeSelectOption></NativeSelect><span className="muted text-xs">{problem.format}</span></div><Tabs value={view} onValueChange={v=>setView(v as string)}><TabsList><TabsTrigger value="source"><Code2/>源码</TabsTrigger><TabsTrigger value="split"><Columns2/>分屏</TabsTrigger><TabsTrigger value="preview"><Eye/>预览</TabsTrigger></TabsList></Tabs></div>
      <div className={`document-surface ${view === 'split' ? 'split-document' : ''}`}>
        {view!=='preview' && <div className="monaco-pane"><Suspense fallback={<p className="p-6 muted">加载编辑器…</p>}><CodeEditor dark={dark} value={text} onChange={v=>update({statements:{...problem.statements,[locale]:v}})}/></Suspense></div>}
        {view!=='source' && <article className="statement-preview"><div className="document-title"><span>题面预览</span><span>{locale==='zh-CN'?'简体中文':'English'} · {problem.format}</span></div>{text ? <Markdown remarkPlugins={[remarkGfm]}>{text}</Markdown> : <p>此语言暂无题面。切换到源码开始编写。</p>}<h2>{locale==='zh-CN'?'样例':'Example'}</h2><div className="samples"><div><header>输入</header><pre>{problem.sampleIn}</pre></div><div><header>输出</header><pre>{problem.sampleOut}</pre></div></div><p className="sample-note">样例由共享数据自动插入，各语言使用同一份输入输出。</p></article>}
      </div><div className="editor-foot"><span><Check size={12}/>内容会自动保存</span><span>UTF-8 · {text.length} 字符</span></div></div>}
    {section==='solutions' && <div className="code-workspace">{!resource ? <div className="resource-browser"><div className="resource-browser-head"><div><h2>代码资源</h2><p className="muted">查看题目使用的参考程序、生成器和判定资源。选择一项后开始编辑。</p></div><Button onClick={addResource}><Plus data-icon="inline-start"/>添加资源</Button></div><div className="resource-grid">{resources.map(item=><button className="resource-card" key={item.id} onClick={()=>setResourceId(item.id)}><span className="resource-card-icon"><FileCode2 /></span><span className="resource-card-main"><strong>{item.role}{item.role === '候选解' && <span className="resource-verdict">预期 {item.expectedVerdict ?? 'AC'}</span>}</strong><small>{item.path}</small><small>{item.language} · {item.content.length.toLocaleString()} 字符</small></span><span className="resource-card-arrow">编辑</span></button>)}</div><div className="resource-note">允许的资源角色：{resourceRoles.join('、')}。候选解可添加多个，并分别设置预期判题结果。运行测试目前只执行传统题的参考程序。</div></div> : <><div className="editor-toolbar resource-editor-toolbar"><Button variant="ghost" size="sm" onClick={()=>setResourceId(null)}><ArrowLeft data-icon="inline-start"/>返回资源清单</Button><div className="resource-editor-title"><FileCode2/><strong>{resource.role}</strong><span className="muted">{resource.path}</span></div><div className="resource-editor-actions"><Button variant="outline" size="sm" onClick={openResourceExternally} disabled={!projectPath}><ExternalLink data-icon="inline-start"/>外部打开</Button><Button variant="ghost" size="icon-sm" aria-label="删除当前代码资源" disabled={resources.length<=1} onClick={()=>{const next=resources.filter(item=>item.id!==resource.id);update({resources:next});setResourceId(null)}}><Trash2/></Button></div></div><div className="resource-editor-meta"><label className="resource-field"><span>资源类型</span><Select value={resourceRoles.includes(resource.role) ? resource.role : resourceRoles[0]} onValueChange={value=>updateResource({role:value as ResourceRole})}><SelectTrigger aria-label="资源角色"><SelectValue /></SelectTrigger><SelectContent>{resourceRoles.map(role=><SelectItem key={role} value={role}>{role}</SelectItem>)}</SelectContent></Select></label>{resource.role === '候选解' && <label className="resource-field"><span>预期结果</span><Select value={resource.expectedVerdict ?? 'AC'} onValueChange={value=>updateResource({expectedVerdict:value as ExpectedVerdict})}><SelectTrigger aria-label="预期判题结果"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="AC">AC · 通过</SelectItem><SelectItem value="WA">WA · 答案错误</SelectItem><SelectItem value="TLE">TLE · 超时</SelectItem><SelectItem value="MLE">MLE · 超出内存</SelectItem><SelectItem value="RE">RE · 运行错误</SelectItem><SelectItem value="CE">CE · 编译错误</SelectItem></SelectContent></Select></label>}<label className="resource-field resource-field-path"><span>文件路径</span><Input aria-label="资源路径" value={resource.path} onChange={event=>updateResource({path:event.target.value})} /></label><label className="resource-field"><span>编程语言</span><Select value={resource.language} onValueChange={value=>updateResource({language:value as CodeResource['language']})}><SelectTrigger aria-label="资源语言"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="C++">C++</SelectItem><SelectItem value="Java">Java</SelectItem><SelectItem value="Python">Python</SelectItem></SelectContent></Select></label></div><div className="monaco-pane"><Suspense fallback={<p>加载编辑器…</p>}><CodeEditor dark={dark} value={resource.content} onChange={content=>updateResource({content})} language={resource.language==='C++'?'cpp':resource.language.toLowerCase()}/></Suspense></div></> }</div>}
    {section==='tests' && <TestsPage key={problem.id} problem={problem} update={update} projectPath={projectPath} dark={dark}/>}
    {section==='metadata' && <div className="content-scroll"><div className="settings-content"><h2>基本信息</h2><p className="muted">配置在不同语言题面之间共享。</p><FieldGroup><Field><FieldLabel htmlFor="title">题目标题</FieldLabel><Input id="title" value={problem.title} onChange={e=>update({title:e.target.value})}/></Field><Field><FieldLabel htmlFor="format">题面格式</FieldLabel><NativeSelect id="format" value={problem.format} onChange={e=>update({format:e.target.value as Problem['format']})}>{['Markdown','LaTeX','Typst','富文本'].map(value=><NativeSelectOption key={value}>{value}</NativeSelectOption>)}</NativeSelect><span className="field-help">题面源码按所选格式保存；当前仅支持 Markdown 预览。</span></Field><Field><FieldLabel htmlFor="kind">题型模板</FieldLabel><NativeSelect id="kind" value={problem.kind} onChange={e=>update({kind:e.target.value as Problem['kind']})}>{['传统题','交互题','通信题','函数接口题','输出题'].map(value=><NativeSelectOption key={value}>{value}</NativeSelectOption>)}</NativeSelect></Field><Field><FieldLabel htmlFor="tags">标签</FieldLabel><Input id="tags" value={problem.tags.join('、')} onChange={e=>update({tags:e.target.value.split(/[、,，]/).map(tag=>tag.trim()).filter(Boolean)})} placeholder="图论、最短路"/><span className="field-help">使用顿号或逗号分隔标签。</span></Field><Field><FieldLabel htmlFor="time">时间限制（ms）</FieldLabel><Input id="time" type="number" min={1} value={problem.time} onChange={e=>update({time:Math.max(1,Number(e.target.value))})}/></Field><Field><FieldLabel htmlFor="memory">内存限制（MB）</FieldLabel><Input id="memory" type="number" min={1} value={problem.memory} onChange={e=>update({memory:Math.max(1,Number(e.target.value))})}/></Field><Field><FieldLabel htmlFor="sample-in">样例输入</FieldLabel><Textarea id="sample-in" value={problem.sampleIn} onChange={e=>update({sampleIn:e.target.value})}/></Field><Field><FieldLabel htmlFor="sample-out">样例输出</FieldLabel><Textarea id="sample-out" value={problem.sampleOut} onChange={e=>update({sampleOut:e.target.value})}/></Field><Field><FieldLabel htmlFor="judge-mode">判定方式</FieldLabel><NativeSelect id="judge-mode" value={judgeMode} onChange={e=>updateJudge({mode:e.target.value as JudgeConfig['mode']})}>{[['default','标准输出比较'],['special-judge','Special Judge'],['interactive','交互判定'],['communication','通信判定'],['function','函数接口判定']].map(([value,label])=><NativeSelectOption key={value} value={value}>{label}</NativeSelectOption>)}</NativeSelect><span className="field-help">判定方式只记录题包配置；当前本机运行器仅支持标准输出比较。</span></Field>{judgeMode !== 'default' && <Field><FieldLabel htmlFor="judge-command">判定器启动命令</FieldLabel><Input id="judge-command" value={problem.judge?.command ?? ''} onChange={e=>updateJudge({command:e.target.value})} placeholder="例如 checker --input {input} --output {output}"/><span className="field-help">导出时写入判定配置，不会在未确认时执行。</span></Field>}{(judgeMode === 'interactive' || judgeMode === 'communication') && <Field><FieldLabel htmlFor="judge-protocol">交互/通信协议</FieldLabel><Textarea id="judge-protocol" value={problem.judge?.protocol ?? ''} onChange={e=>updateJudge({protocol:e.target.value})} placeholder="描述角色、输入输出通道、结束条件和错误处理。"/></Field>}</FieldGroup></div></div>}
  </>
}
