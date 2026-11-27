import { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import clientGuide from '../../../docs/client-guide.md?raw'
import { ArrowDown, ArrowUp, ArrowUpRight, BookOpen, Bot, Copy, FileText, FolderOpen, GitCommitHorizontal, Layers, Palette, Plus, RefreshCw, Settings2, Terminal, Trash2 } from 'lucide-react'
import { ThemeSelector } from '@/components/theme/ThemeSelector'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Field, FieldGroup, FieldLabel, FieldDescription } from '@/components/ui/field'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { DemoState, Page, Problem } from './model'
import { GeneratorHelp } from '../testing/GeneratorHelp'
import { ModelPicker } from '../agent/ModelPicker'
import { useModelSettings } from '../agent/modelSettings'


function SettingsPage({ dark, theme, setTheme, colorScheme, setColorScheme, notice }: { dark: boolean; theme: string; setTheme: (value: string) => void; colorScheme: string; setColorScheme: (value: string) => void; notice: (message: string) => void }) {
  const [draft, update] = useModelSettings()
  const [tools, setTools] = useState<{ id: string; label: string; available: boolean; version: string }[]>([])
  const [detectingTools, setDetectingTools] = useState(false)
  const [apiKey, setApiKey] = useState('')
  const [hasCredentials, setHasCredentials] = useState(false)
  const [credentialBusy, setCredentialBusy] = useState(false)
  const [connectionMessage, setConnectionMessage] = useState('')
  const [activeSection, setActiveSection] = useState('appearance')
  useEffect(() => { void window.projectFiles?.credentialsStatus?.().then(setHasCredentials).catch(() => setHasCredentials(false)) }, [])
  async function detectTools() {
    if (!window.projectFiles?.detectTools) { notice('请在 Shammaru 桌面应用中检测本机工具链。'); return }
    setDetectingTools(true)
    try { setTools(await window.projectFiles.detectTools()) }
    catch (error) { notice(error instanceof Error ? `工具链检测失败：${error.message}` : '工具链检测失败。') }
    finally { setDetectingTools(false) }
  }
  async function saveCredentials() {
    if (!window.projectFiles?.saveCredentials) { notice('请在 Shammaru 桌面应用中保存模型凭据。'); return }
    setCredentialBusy(true); setConnectionMessage('')
    try { setHasCredentials(await window.projectFiles.saveCredentials(apiKey)); setApiKey(''); window.dispatchEvent(new Event('shammaru-credentials-changed')); notice(apiKey.trim() ? '模型 API Key 已保存。' : '模型 API Key 已删除。') }
    catch (error) { setConnectionMessage(error instanceof Error ? error.message : '模型凭据保存失败。') }
    finally { setCredentialBusy(false) }
  }
  async function testConnection() {
    if (!window.projectFiles?.testModelConnection) { setConnectionMessage('请在 Shammaru 桌面应用中测试模型连接。'); return }
    setCredentialBusy(true); setConnectionMessage('正在连接模型服务…')
    try { const result = await window.projectFiles.testModelConnection(draft.endpoint, draft.model); setConnectionMessage(result.message) }
    catch (error) { setConnectionMessage(error instanceof Error ? error.message : '模型服务连接失败。') }
    finally { setCredentialBusy(false) }
  }
  const sections = [
    { id: 'appearance', label: '外观', description: '主题与显示', icon: Palette },
    { id: 'models', label: '模型服务', description: '连接与凭据', icon: Bot },
    { id: 'agent', label: 'Agent', description: '权限与提示词', icon: Settings2 },
    { id: 'toolchain', label: '本地工具链', description: '编译与运行', icon: Terminal },
  ] as const
  function jumpTo(id: string) {
    setActiveSection(id)
    document.getElementById(`settings-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  return <div className="content-scroll settings-page-scroll"><div className="settings-layout">
    <aside className="settings-nav" aria-label="设置目录"><div className="settings-nav-heading"><span className="eyebrow">PREFERENCES</span><strong>工作区设置</strong></div><nav>{sections.map(({ id, label, description, icon: Icon }) => <button key={id} className={activeSection === id ? 'active' : ''} onClick={() => jumpTo(id)}><span className="settings-nav-icon"><Icon size={15} /></span><span><strong>{label}</strong><small>{description}</small></span></button>)}</nav><div className="settings-nav-footer"><span className="status-dot" />自动保存</div></aside>
    <div className="settings-content">
    <div className="page-toolbar settings-toolbar"><div><div className="eyeline">WORKSPACE / PREFERENCES</div><h1>工作区设置</h1><p className="muted">配置外观、模型和 Agent 的工作边界。</p></div><Badge variant="secondary">自动保存</Badge></div>
    <section id="settings-appearance" className="settings-section"><div className="settings-section-heading"><div><h2>外观</h2><p className="muted">主题与显示</p></div><Palette size={16} /></div><FieldGroup><Field><FieldLabel htmlFor="settings-theme">主题模式</FieldLabel><NativeSelect id="settings-theme" value={theme} onChange={e=>setTheme(e.target.value)}>{[['system','跟随系统'],['light','浅色'],['dark','深色']].map(([value,label])=><NativeSelectOption key={value} value={value}>{label}</NativeSelectOption>)}</NativeSelect><FieldDescription>当前使用{dark?'深色':'浅色'}主题。</FieldDescription></Field><Field><FieldLabel>配色方案</FieldLabel><FieldDescription>选择你喜欢的配色方案，实时预览效果。</FieldDescription><ThemeSelector currentTheme={colorScheme} onThemeChange={setColorScheme} isDark={dark}/></Field></FieldGroup></section>
    <section id="settings-models" className="settings-section"><div className="settings-section-heading"><div><h2>模型服务</h2><p className="muted">连接与凭据</p></div><Bot size={16} /></div><FieldGroup>
      <Field><FieldLabel htmlFor="settings-provider">模型提供商</FieldLabel><NativeSelect id="settings-provider" value={draft.provider} onChange={e=>update({provider:e.target.value})}><NativeSelectOption value="OpenAI 兼容接口">OpenAI 兼容接口</NativeSelectOption><NativeSelectOption value="本地模型">本地模型（OpenAI 兼容接口）</NativeSelectOption></NativeSelect><span className="field-help">当前连接测试使用 OpenAI 兼容的 /models 接口。</span></Field>
      <Field><FieldLabel htmlFor="settings-endpoint">API 地址</FieldLabel><Input id="settings-endpoint" value={draft.endpoint} onChange={e=>update({endpoint:e.target.value})}/></Field>
      <ModelPicker endpoint={draft.endpoint} model={draft.model} change={model => update({ model })} />
      <Field><FieldLabel htmlFor="settings-api-key">API Key</FieldLabel><Input id="settings-api-key" type="password" autoComplete="off" value={apiKey} onChange={e=>setApiKey(e.target.value)} placeholder={hasCredentials ? '已保存，如需更换请重新输入' : '输入后安全保存到本机'} /></Field>
      <div className="settings-inline-actions"><Button variant="outline" disabled={credentialBusy || !apiKey.trim()} onClick={()=>void saveCredentials()}>保存凭据</Button><Button variant="outline" disabled={credentialBusy || !hasCredentials} onClick={()=>void testConnection()}>测试连接</Button><Badge variant={hasCredentials ? 'secondary' : 'outline'}>{hasCredentials ? '凭据已保存' : '需要配置 API 凭据'}</Badge></div>
      {connectionMessage && <p className="field-help" role="status">{connectionMessage}</p>}
    </FieldGroup></section>
    <section id="settings-agent" className="settings-section"><div className="settings-section-heading"><div><h2>Agent 权限与提示词</h2><p className="muted">权限与提示词</p></div><Settings2 size={16} /></div><p className="muted">自定义提示词会覆盖系统默认提示词；命令执行仍需在任务中单独确认。</p><FieldGroup><Field><FieldLabel htmlFor="settings-prompt">自定义系统提示词</FieldLabel><textarea id="settings-prompt" className="settings-prompt" value={draft.prompt} onChange={e=>update({prompt:e.target.value})} placeholder="例如：优先使用中文，并在每次建议中列出验证依据。"/></Field><label className="settings-toggle"><input type="checkbox" checked={draft.readProject} onChange={e=>update({readProject:e.target.checked})}/><span><strong>允许读取当前项目</strong><small>题目、资源和历史版本可作为 Agent 上下文。</small></span></label><label className="settings-toggle"><input type="checkbox" checked={draft.allowCommands} onChange={e=>update({allowCommands:e.target.checked})}/><span><strong>允许提出命令执行请求</strong><small>执行前仍必须由用户确认，不会静默运行。</small></span></label></FieldGroup></section>
    <section id="settings-toolchain" className="settings-section"><div className="settings-section-heading"><div><h2>本地工具链</h2><p className="muted">编译与运行</p></div><Terminal size={16} /></div><p className="muted">传统题测试运行支持 C++、Java 和 Python；Docker 用于环境检测。</p>{tools.map(tool => <div className="settings-status-row" key={tool.id}><span>{tool.label}</span><Badge variant={tool.available ? "secondary" : "outline"}>{tool.available ? tool.version : "未安装"}</Badge></div>)}<Button variant="outline" onClick={detectTools} disabled={detectingTools}>{detectingTools ? "检测中…" : "检测本机工具链"}</Button></section>
    </div></div></div>
}

function GuidePage({ notice }: { notice: (message: string) => void }) {
  return <div className="content-scroll"><div className="settings-content guide-page">
    <div className="page-toolbar"><div><h1>文档与使用引导</h1><p className="muted">跟随引导完成第一道题，或随时查阅使用文档。</p></div></div>
    <section className="settings-section"><h2>开始一次出题流程</h2><p className="muted">引导会打开对应页面，并检查实际完成情况。可以暂停、继续或跳过暂时不需要的步骤。</p><div className="flex gap-2 flex-wrap"><Button onClick={()=>notice('开始交互式引导')}>从头开始</Button><Button variant="outline" onClick={()=>notice('继续交互式引导')}>继续上次引导</Button></div></section>
    <article className="generator-help-body"><ReactMarkdown remarkPlugins={[remarkGfm]}>{clientGuide}</ReactMarkdown></article>
    <section className="settings-section"><h2>测试数据与生成器</h2><GeneratorHelp /></section>
  </div></div>
}

export function ProjectPages({ page, state, project, query, selectProblem, selectProject, create, change, copy, dark, theme, setTheme, colorScheme, setColorScheme, notice, localProjectPath }: { page: Page; state: DemoState; project: string; query: string; selectProblem: (id: string)=>void; selectProject: (id: string)=>void; create: ()=>void; change: (s: DemoState)=>void; copy: (p: Problem)=>void; dark: boolean; theme: string; setTheme: (v: string)=>void; colorScheme: string; setColorScheme: (v: string)=>void; notice:(s:string)=>void; localProjectPath: string | null }) {
  const [commit,setCommit]=useState('')
  const [git,setGit]=useState<{branch:string;head:string;dirty:boolean;files:string[];commits:{id:string;shortId:string;message:string;createdAt:string}[]}|null>(null)
  const [gitBusy,setGitBusy]=useState(false)
  const [diff,setDiff]=useState('')
  const [diffBusy,setDiffBusy]=useState(false)
  const problems=state.problems.filter(p=>p.project===project)
  const projectName=state.projects.find(p=>p.id===project)?.name
  useEffect(()=>{ if(page!=='history'||!localProjectPath||!window.projectFiles?.gitStatus){setGit(null);return} void window.projectFiles.gitStatus(localProjectPath).then(setGit).catch(()=>setGit(null)) },[page,localProjectPath,state])
  async function loadDiff() {
    if(!localProjectPath||!window.projectFiles?.gitDiff)return
    setDiffBusy(true)
    try { setDiff(await window.projectFiles.gitDiff(localProjectPath)) }
    catch(error) { notice(error instanceof Error?`无法读取差异：${error.message}`:'无法读取项目差异。') }
    finally { setDiffBusy(false) }
  }
  async function revertCommit(record: { id: string; shortId: string; message: string }) {
    if (!localProjectPath || !window.projectFiles?.gitRevert || !window.confirm(`确定要回滚提交“${record.message}”（${record.shortId}）吗？Git 会创建一个新的反向提交，当前未提交修改必须先处理。`)) return
    setGitBusy(true)
    try { await window.projectFiles.gitRevert(localProjectPath, record.id); setGit(await window.projectFiles.gitStatus(localProjectPath)); setDiff(''); notice('已创建反向提交，项目已回滚到该提交之前的状态。') }
    catch(error) { notice(error instanceof Error ? `回滚失败：${error.message}` : '回滚失败，可能存在冲突。') }
    finally { setGitBusy(false) }
  }
  if(page==='guide') return <GuidePage notice={notice}/>
  if(page==='settings') return <SettingsPage dark={dark} theme={theme} setTheme={setTheme} colorScheme={colorScheme} setColorScheme={setColorScheme} notice={notice}/>
  if(page==='home') return <div className="content-scroll home-page"><div className="home-hero"><div className="home-symbol">sh</div><div><div className="eyeline">SHAMMARU WORKSPACE</div><h1>从一个想法，开始一道好题。</h1><p className="muted">打开一个本地项目，继续你的题面、测试和 Agent 协作。</p></div><Button onClick={create}><Plus data-icon="inline-start"/>新建题目</Button></div><div className="home-section-head"><div><h2>最近项目</h2><p className="muted">项目关闭后仍会留在这里，可随时重新打开。</p></div><Button variant="outline" onClick={()=>notice('请选择要打开的本地项目目录。')}>打开本地项目</Button></div><div className="recent-projects">{state.projects.map(p=><button className="recent-project" key={p.id} onClick={()=>selectProject(p.id)}><span className="project-icon"><FolderOpen size={19}/></span><span><strong>{p.name}</strong><small>{p.path}</small></span><span className="project-meta">{state.problems.filter(x=>x.project===p.id).length} 道题 <ArrowUpRight size={14}/></span></button>)}</div><div className="home-footnote"><BookOpen size={16}/><span>首次使用？查看文档与交互式引导，了解从模板、测试到导出的完整流程。</span><Button variant="outline" onClick={()=>notice('开始交互式引导')}>开始交互式引导</Button><Button variant="link" onClick={()=>notice('打开使用文档')}>查看文档</Button></div></div>
  if(page==='library') return <div className="content-scroll"><div className="page-toolbar"><div><div className="eyeline">{projectName}</div><h1>题库概览</h1><p className="muted">从一个想法，到一道经得起检验的好题。</p></div><Button onClick={create}><Plus data-icon="inline-start"/>新建题目</Button></div><div className="library-overview"><div><span>项目题目</span><strong>{problems.length}<small>道</small></strong></div><div><span>比赛组卷</span><strong>{state.contests.filter(c=>c.project===project).length}<small>套</small></strong></div><div><span>工作模式</span><strong className="mode-label">本地优先<small>本地工作区</small></strong></div></div><div className="table-title">全部题目 <span>{query && `搜索：${query}`}</span></div><Table><TableHeader><TableRow><TableHead>题目名称</TableHead><TableHead>题型</TableHead><TableHead>标签</TableHead><TableHead>测试点</TableHead><TableHead>操作</TableHead></TableRow></TableHeader><TableBody>{problems.filter(p=>p.title.includes(query)||p.tags.some(t=>t.includes(query))).map(p=><TableRow key={p.id}><TableCell><Button variant="link" onClick={()=>selectProblem(p.id)}>{p.title}<ArrowUpRight data-icon="inline-end"/></Button><small className="block muted mono">{p.slug}</small></TableCell><TableCell><Badge variant="outline">{p.kind}</Badge></TableCell><TableCell>{p.tags.join(' / ')}</TableCell><TableCell>{p.tests?.length ?? 0}</TableCell><TableCell><Button variant="ghost" size="icon-sm" aria-label={`复制${p.title}`} onClick={()=>copy(p)}><Copy/></Button></TableCell></TableRow>)}</TableBody></Table>{!problems.length && <div className="empty-page"><FileText/><h2>这里将是下一个好题目的起点</h2><p>选择题型模板，创建第一道题目。</p><Button onClick={create}>创建题目</Button></div>}</div>
  if(page==='contests') return <div className="content-scroll"><div className="page-toolbar"><div><div className="eyeline">{projectName}</div><h1>比赛组卷</h1><p className="muted">组合题目，安排顺序。题目内容始终跟随最新版本。</p></div><Button onClick={()=>change({...state,contests:[...state.contests,{id:crypto.randomUUID(),project,name:'新的比赛组卷',problems:[],exportTarget:'Polygon'}]})}><Plus data-icon="inline-start"/>新建组卷</Button></div>{state.contests.filter(c=>c.project===project).map(c=><section className="contest-block" key={c.id}><div className="contest-title"><Layers size={18}/><Input aria-label="组卷名称" value={c.name} onChange={e=>change({...state,contests:state.contests.map(x=>x.id===c.id?{...x,name:e.target.value}:x)})}/><Badge variant="secondary">{c.problems.length} 道题</Badge></div><div className="contest-config"><span className="muted">导出目标</span><NativeSelect aria-label={`${c.name}导出目标`} value={c.exportTarget??'Polygon'} onChange={e=>change({...state,contests:state.contests.map(x=>x.id===c.id?{...x,exportTarget:e.target.value}:x)})}>{['Polygon','Codeforces','DOMjudge','ICPC problem package'].map(target=><NativeSelectOption key={target}>{target}</NativeSelectOption>)}</NativeSelect><Badge variant="outline">题目跟随最新版本</Badge></div>{c.problems.map((id,i)=>{const p=state.problems.find(x=>x.id===id);return <div className="contest-row" key={id}><span className="letter-box">{String.fromCharCode(65+i)}</span><Button variant="link" onClick={()=>selectProblem(id)}>{p?.title??'题目不存在'}</Button><span className="muted">{p?.kind}</span><div className="flex gap-1 ml-auto">{([-1,1] as const).map((direction)=><Button key={direction} aria-label={`${direction===-1?'上移':'下移'}${p?.title}`} variant="ghost" size="icon-sm" disabled={i+direction<0||i+direction>=c.problems.length} onClick={()=>{const ids=[...c.problems];[ids[i],ids[i+direction]]=[ids[i+direction],ids[i]];change({...state,contests:state.contests.map(x=>x.id===c.id?{...x,problems:ids}:x)})}}>{direction===-1?<ArrowUp/>:<ArrowDown/>}</Button>)}<Button variant="ghost" size="icon-sm" aria-label={`移除${p?.title}`} onClick={()=>change({...state,contests:state.contests.map(x=>x.id===c.id?{...x,problems:x.problems.filter(v=>v!==id)}:x)})}><Trash2/></Button></div></div>})}<NativeSelect aria-label={`为${c.name}添加题目`} value="" onChange={e=>change({...state,contests:state.contests.map(x=>x.id===c.id?{...x,problems:[...x.problems,e.target.value]}:x)})}><NativeSelectOption value="" disabled>＋ 添加项目中的题目</NativeSelectOption>{problems.filter(p=>!c.problems.includes(p.id)).map(p=><NativeSelectOption key={p.id} value={p.id}>{p.title}</NativeSelectOption>)}</NativeSelect></section>)}</div>
  if(page==='history') { const exports=(state.exports??[]).filter(item=>item.project===project); return <div className="content-scroll"><div className="page-toolbar"><div><div className="eyeline">{git?.branch??'main'} / {projectName}</div><h1>版本管理</h1><p className="muted">查看项目状态，确认文件差异后提交已保存的题目文件。</p></div><Badge variant={git?.dirty?'outline':'secondary'}>{localProjectPath?(git?.dirty?'有未提交修改':'工作区干净'):'需要打开本地项目'}</Badge></div>{localProjectPath&&<div className="commit-box"><h2>创建提交</h2><Input aria-label="提交说明" placeholder="例如：完善最短路题面" value={commit} onChange={e=>setCommit(e.target.value)}/><div className="flex gap-2 justify-end"><Button variant="outline" disabled={diffBusy} onClick={()=>void loadDiff()}><RefreshCw data-icon="inline-start"/>{diffBusy?'读取中…':'查看文件差异'}</Button><Button disabled={!commit.trim()||gitBusy||!git?.dirty} onClick={async()=>{setGitBusy(true);try{await window.projectFiles?.gitCommit(localProjectPath,commit.trim());setCommit('');setDiff('');setGit(await window.projectFiles!.gitStatus(localProjectPath));notice('提交已写入项目 Git 仓库。')}catch(error){notice(error instanceof Error?`提交失败：${error.message}`:'提交失败。')}finally{setGitBusy(false)}}}><GitCommitHorizontal data-icon="inline-start"/>{gitBusy?'提交中…':'创建提交'}</Button></div>{diff&&<pre className="git-diff">{diff}</pre>}{!diff&&git?.dirty&&<p className="field-help">提交前建议先查看文件差异。</p>}</div>}{!localProjectPath&&<p className="muted">打开本地项目后，这里会显示真实 Git 状态和提交记录。</p>}<h2 className="mt-8 mb-4">提交记录</h2>{(git?.commits??[]).length===0?<p className="muted">暂无提交记录。</p>:(git?.commits??[]).map(record=><div className="history-row" key={record.id}><GitCommitHorizontal/><div><strong>{record.message}</strong><p className="muted">{record.shortId} · {new Date(record.createdAt).toLocaleString()}</p></div><Button variant="ghost" size="sm" disabled={gitBusy || git?.dirty} onClick={()=>void revertCommit(record)}>回滚</Button><Badge variant="secondary">已提交</Badge></div>)}<h2 className="mt-8 mb-4">导出记录</h2>{exports.length===0?<p className="muted">暂无导出记录。</p>:exports.map(record=><div className="history-row" key={record.id}><GitCommitHorizontal/><div><strong>{record.target} 题包快照</strong><p className="muted">{new Date(record.createdAt).toLocaleString()} · {record.problemCount} 道题</p></div><Badge variant={record.verified?'secondary':'outline'}>{record.verified?'已检查':'未验证草稿'}</Badge></div>)}</div> }
  return <div className="content-scroll"><div className="settings-content"><BookOpen size={26}/><h1 className="mt-5">从想法到一道好题</h1><p className="muted">Shammaru 出题工作台 · 使用指南</p>{[['建立你的工作区','打开或创建本地项目，项目文件会保存在你选择的目录中。'],['编写与预览','题面支持中英文切换，使用源码、分屏或预览视图编辑；样例在题目配置中共享维护。'],['验证每一种可能','为测试点填写输入与期望输出；确认后可运行本机 C++ 参考程序并查看逐点结果。'],['组合与交付','比赛组卷中选题并调整顺序，同一道题的修改同步到所有引用它的组卷。'],['与 Agent 协作','配置模型服务后，可在右侧分配任务并审阅修改差异。']].map(([title,desc],i)=><div className="guide-step" key={title}><span>{i+1}</span><div><h2>{title}</h2><p className="muted">{desc}</p></div></div>)}</div></div>
}
