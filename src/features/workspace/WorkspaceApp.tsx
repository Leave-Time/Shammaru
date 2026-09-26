import { useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2, ChevronRight, Download, FolderOpen, GitBranch, Home, Menu, Minus, PanelRight, Plus, Square, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Checkbox } from '@/components/ui/checkbox'
import { Sidebar } from './Sidebar'
import { loadDemo, type ExportRecord, type Page, type Section, type Kind, type Problem } from './model'
import { ProblemWorkspace } from '../editor/ProblemWorkspace'
import { ProjectPages } from './ProjectPages'
import { AgentPanel } from '../agent/AgentPanel'

export default function WorkspaceApp() {
  const [state,setState]=useState(loadDemo)
  const [project,setProject]=useState(state.projects[0].id)
  const [selected,setSelected]=useState(state.problems[0]?.id??'')
  const [page,setPage]=useState<Page>('problem')
  const [closed,setClosed]=useState(false)
  const [section,setSection]=useState<Section>('statement')
  const [query,setQuery]=useState('')
  const [ai,setAi]=useState(true)
  const [menu,setMenu]=useState(false)
  const [theme,setTheme]=useState('system')
  const [systemDark,setSystemDark]=useState(matchMedia('(prefers-color-scheme: dark)').matches)
  const [message,setMessage]=useState('')
  const [saveError,setSaveError]=useState(false)
  const [dialog,setDialog]=useState<'problem'|'project'|'copy'|'export'|null>(null)
  const [name,setName]=useState('')
  const [kind,setKind]=useState<Kind>('传统题')
  const [copySource,setCopySource]=useState<Problem|null>(null)
  const [copyTarget,setCopyTarget]=useState(project)
  const [exportTarget,setExportTarget]=useState('Polygon')
  const [exportAcknowledged,setExportAcknowledged]=useState(false)
  const [windowMaximized,setWindowMaximized]=useState(false)
  const hasWindowControls=typeof window.windowControls!=='undefined'
  const dark=theme==='dark'||(theme==='system'&&systemDark)
  const problem=state.problems.find(p=>p.id===selected&&p.project===project)
  const currentProject=state.projects.find(p=>p.id===project)!
  const exportChecks=state.problems.filter(p=>p.project===project).flatMap(problem=>[
    {label:`${problem.title} · 题面`,ok:Boolean(problem.title.trim()&&problem.statements['zh-CN']?.trim())},
    {label:`${problem.title} · 样例`,ok:Boolean(problem.sampleIn.trim()&&problem.sampleOut.trim())},
    {label:`${problem.title} · 参考代码`,ok:Boolean(problem.code.trim())},
  ])
  const exportWarnings=exportChecks.filter(check=>!check.ok)
  useEffect(()=>{try{localStorage.setItem('shammaru-preview-v1',JSON.stringify(state));setSaveError(false)}catch{setSaveError(true)}},[state])
  useEffect(()=>{document.documentElement.classList.toggle('dark',dark)},[dark])
  useEffect(()=>{const mq=matchMedia('(prefers-color-scheme: dark)');const handler=()=>setSystemDark(mq.matches);mq.addEventListener('change',handler);return()=>mq.removeEventListener('change',handler)},[])
  useEffect(()=>{const handle=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key==='k'){e.preventDefault();if(closed){setMessage('请先打开一个历史项目，再搜索题目。');return}setMenu(true);setPage('library');document.querySelector<HTMLInputElement>('[aria-label="搜索题目"]')?.focus()}};window.addEventListener('keydown',handle);return()=>window.removeEventListener('keydown',handle)},[closed])
  useEffect(()=>{if(message){const t=setTimeout(()=>setMessage(''),6000);return()=>clearTimeout(t)}},[message])
  useEffect(()=>{
    if(!window.windowControls) return
    void window.windowControls.isMaximized().then(setWindowMaximized)
    return window.windowControls.onMaximizedChange(setWindowMaximized)
  },[])
  function navigate(p:Page){
    if(closed && p!=='home' && p!=='settings' && p!=='guide'){
      setMessage('请先从历史项目中打开一个项目，再进入题库、组卷或版本管理。')
      return
    }
    setPage(p);setClosed(p==='home');setMenu(false)
  }
  function selectProblem(id:string){setSelected(id);setPage('problem');setClosed(false);setMenu(false)}
  function selectProject(id:string){setProject(id);setSelected(state.problems.find(p=>p.project===id)?.id??'');setPage('library');setClosed(false);setMenu(false)}
  function update(changes:Partial<Problem>){setState(s=>({...s,problems:s.problems.map(p=>p.id===selected?{...p,...changes}:p)}))}
  function create(){
    if(closed){setMessage('请先打开一个历史项目，再创建题目。');return}
    setName('');setDialog('problem')
  }
  function submit(){
    if(dialog==='project'){const id=crypto.randomUUID();setState(s=>({...s,projects:[...s.projects,{id,name:name.trim(),path:'浏览器演示项目'}]}));setProject(id);setSelected('');setPage('library')}
    if(dialog==='problem'){const id=crypto.randomUUID();const p:Problem={id,project,title:name.trim(),slug:'problem-'+id.slice(0,6),kind,tags:[],time:1000,memory:256,format:'Markdown',statements:{'zh-CN':'## 题目描述\n\n从这里开始编写你的题目。\n\n## 输入格式\n\n## 输出格式\n\n## 数据范围\n'},code:'// 参考实现\n',sampleIn:'',sampleOut:'',count:0};setState(s=>({...s,problems:[...s.problems,p]}));selectProblem(id);setSection('statement')}
    if(dialog==='copy'&&copySource){const id=crypto.randomUUID();setState(s=>({...s,problems:[...s.problems,{...structuredClone(copySource),id,project:copyTarget,title:name.trim(),slug:copySource.slug+'-copy-'+id.slice(0,4)}]}));setMessage('已创建独立题目副本，可切换到目标项目查看。')}
    setDialog(null)
  }
  function openExport(){setExportAcknowledged(false);setDialog('export')}
  async function openProjectFolder(){
    if(!window.projectFiles){setMessage('桌面版将在这里打开本地项目；当前浏览器预览使用演示项目。');return}
    const folder=await window.projectFiles.openFolder()
    if(!folder)return
    const existing=state.projects.find(item=>item.path===folder.path)
    if(existing){setProject(existing.id);setSelected(state.problems.find(item=>item.project===existing.id)?.id??'');setClosed(false);setPage('library');setMessage(`已重新打开历史项目：${existing.name}`);return}
    const id=crypto.randomUUID()
    setState(s=>({...s,projects:[...s.projects,{id,name:folder.name,path:folder.path}]}))
    setProject(id);setSelected('');setClosed(false);setPage('library');setMessage(`已打开本地项目：${folder.name}。题目文件读取将在文件服务接入后启用。`)
  }
  function notify(message:string){
    if(message==='桌面版将在这里打开本地项目；当前原型使用左侧演示项目。'){void openProjectFolder();return}
    setMessage(message)
  }
  function download(){if(exportWarnings.length&&!exportAcknowledged){setMessage('请确认你了解当前导出仍是未验证草稿。');return}const verified=exportWarnings.length===0;const createdAt=new Date().toISOString();const snapshot={kind:'shammaru-ui-preview',verified,target:exportTarget,createdAt,project:currentProject,problems:state.problems.filter(p=>p.project===project),contests:state.contests.filter(c=>c.project===project),checks:exportChecks};const url=URL.createObjectURL(new Blob([JSON.stringify(snapshot,null,2)],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download='shammaru-preview-snapshot.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);const record:ExportRecord={id:crypto.randomUUID(),project,target:exportTarget,createdAt,verified,problemCount:state.problems.filter(p=>p.project===project).length};setState(s=>({...s,exports:[record,...(s.exports??[])]}));setDialog(null);setMessage(verified?'已下载检查通过的演示快照（JSON），并保存导出记录。':'已下载未验证演示快照（JSON），并保存导出记录。')}
  return <div className={`app-shell ${ai&&!closed?'with-agent':''} ${menu?'menu-open':''} ${closed?'is-home':''}`}>
    <Sidebar state={state} project={project} selected={selected} page={page} query={query} setQuery={setQuery} navigate={navigate} selectProject={selectProject} selectProblem={selectProblem} create={create} addProject={()=>{setName('');setDialog('project')}} projectOpen={!closed}/>
    <div className="main-column"><header className="topbar window-titlebar"><div className="topbar-brand"><span className="topbar-mark">sh</span><strong>shammaru</strong></div><Button className="mobile-menu" size="icon-sm" variant="ghost" aria-label="打开项目导航" onClick={()=>setMenu(v=>!v)}><Menu/></Button><div className="breadcrumb"><Button variant="ghost" size="icon-xs" aria-label="返回工作区首页" onClick={()=>navigate('home')}><Home/></Button><ChevronRight size={13}/><FolderOpen size={14}/><span>{closed?'工作区首页':currentProject.name}</span>{!closed&&<><ChevronRight size={13}/><span>{page==='problem'?problem?.title:'工作区'}</span></>}</div><div className="topbar-actions">{!closed&&<Badge variant="outline">本地预览</Badge>}{!closed&&<Button variant="ghost" size="sm" onClick={()=>navigate('history')}><GitBranch data-icon="inline-start"/>main</Button>}{!closed&&<Button variant="outline" size="sm" onClick={openExport}><Download data-icon="inline-start"/>导出</Button>}<Button aria-label="切换 AI 面板" variant={ai&&!closed?'secondary':'ghost'} size="icon-sm" onClick={()=>setAi(v=>!v)}><PanelRight/></Button>{!closed&&<Button variant="ghost" size="sm" className="close-project" onClick={()=>{setClosed(true);setPage('home');setAi(false);setMessage('项目已关闭，仍保留在最近项目中。')}}><X data-icon="inline-start"/>关闭项目</Button>}{hasWindowControls&&<div className="window-controls"><button className="window-control" aria-label="最小化窗口" onClick={()=>window.windowControls?.minimize()}><Minus size={14}/></button><button className="window-control" aria-label={windowMaximized?'还原窗口':'最大化窗口'} onClick={()=>window.windowControls?.toggleMaximize()}>{windowMaximized?<Square size={12}/>:<Square size={14}/>}</button><button className="window-control close" aria-label="关闭窗口" onClick={()=>window.windowControls?.close()}><X size={14}/></button></div>}</div></header>
      <main>{closed?<ProjectPages page="home" state={state} project={project} query={query} selectProblem={selectProblem} selectProject={selectProject} create={create} change={setState} copy={()=>undefined} dark={dark} theme={theme} setTheme={setTheme} notice={notify}/>:page==='problem'&&problem?<ProblemWorkspace key={problem.id} problem={problem} update={update} dark={dark} section={section} setSection={setSection} notice={setMessage}/>:<ProjectPages key={`${page}-${project}`} page={page==='problem'?'library':page} state={state} project={project} query={query} selectProblem={selectProblem} selectProject={selectProject} create={create} change={setState} copy={p=>{setCopySource(p);setName(p.title+' · 副本');setCopyTarget(project);setDialog('copy')}} dark={dark} theme={theme} setTheme={setTheme} notice={notify}/>}</main>
      <footer className="statusbar"><span><GitBranch size={12}/>main<span className="status-dot"/>{saveError?'草稿保存失败':'浏览器草稿已保存'}</span><span>前端原型 · 未连接本地文件与模型服务<span>UTF-8</span></span></footer>
    </div>
    {ai&&!closed&&<AgentPanel problem={problem} dark={dark} close={()=>setAi(false)} accept={(id,base,next)=>{const target=state.problems.find(p=>p.id===id);if(target?.statements['zh-CN']!==base){setMessage('题面已发生变化，请重新生成建议后审阅。');return}setState(s=>({...s,problems:s.problems.map(p=>p.id===id?{...p,statements:{...p.statements,'zh-CN':next}}:p)}));setMessage('已接受演示修改并保存草稿。')}}/>}
    {message&&<div className="feedback" role="status">{message}<Button variant="ghost" size="icon-xs" aria-label="关闭提示" onClick={()=>setMessage('')}><X/></Button></div>}
    <Dialog open={dialog!==null} onOpenChange={open=>{if(!open)setDialog(null)}}><DialogContent><DialogTitle>{dialog==='project'?'添加演示项目':dialog==='copy'?'复制到项目':dialog==='export'?'导出预览':'创建一道新题'}</DialogTitle><DialogDescription>{dialog==='export'?'先确认检查结果。当前可下载演示快照，尚不生成正式题包。':'原型数据保存于当前浏览器，不会创建本机项目文件。'}</DialogDescription>{dialog==='export'?<FieldGroup><Field><FieldLabel htmlFor="export-target">目标格式</FieldLabel><NativeSelect id="export-target" value={exportTarget} onChange={e=>setExportTarget(e.target.value)}>{['Polygon','Codeforces','DOMjudge','ICPC problem package'].map(v=><NativeSelectOption key={v}>{v}</NativeSelectOption>)}</NativeSelect></Field><div className="export-check"><div className="export-check-summary"><Badge variant={exportWarnings.length?'outline':'secondary'}>{exportWarnings.length?`${exportWarnings.length} 项需确认`:'检查通过'}</Badge><span>{exportChecks.length-exportWarnings.length}/{exportChecks.length} 项通过</span></div><div className="export-check-list">{exportChecks.map(check=><div key={check.label} className={check.ok?'export-check-row':'export-check-row warning'}>{check.ok?<CheckCircle2 size={14}/>:<AlertTriangle size={14}/>}<span>{check.label}</span></div>)}</div>{exportWarnings.length>0&&<label className="export-acknowledge"><Checkbox checked={exportAcknowledged} onCheckedChange={value=>setExportAcknowledged(value===true)}/><span>我了解这将导出未验证草稿，检查结果会随快照保存。</span></label>}<p>演示快照为 JSON，不是所选平台的正式题包。</p></div></FieldGroup>:<FieldGroup><Field><FieldLabel htmlFor="new-name">{dialog==='project'?'项目名称':'题目名称'}</FieldLabel><Input id="new-name" autoFocus value={name} onChange={e=>setName(e.target.value)} placeholder="给你的新想法起个名字"/></Field>{dialog==='problem'&&<Field><FieldLabel htmlFor="kind">题型模板</FieldLabel><NativeSelect id="kind" value={kind} onChange={e=>setKind(e.target.value as Kind)}>{['传统题','交互题','通信题','函数接口题','输出题'].map(v=><NativeSelectOption key={v}>{v}</NativeSelectOption>)}</NativeSelect></Field>}{dialog==='copy'&&<Field><FieldLabel htmlFor="target-project">目标项目</FieldLabel><NativeSelect id="target-project" value={copyTarget} onChange={e=>setCopyTarget(e.target.value)}>{state.projects.map(p=><NativeSelectOption key={p.id} value={p.id}>{p.name}</NativeSelectOption>)}</NativeSelect></Field>}</FieldGroup>}<DialogFooter><Button variant="outline" onClick={()=>setDialog(null)}>取消</Button><Button disabled={dialog!=='export'&&!name.trim()||(dialog==='export'&&exportWarnings.length>0&&!exportAcknowledged)} onClick={dialog==='export'?download:submit}>{dialog==='export'?<Download data-icon="inline-start"/>:<Plus data-icon="inline-start"/>}{dialog==='export'?'下载演示快照':dialog==='copy'?'创建独立副本':'创建'}</Button></DialogFooter></DialogContent></Dialog>
  </div>
}
