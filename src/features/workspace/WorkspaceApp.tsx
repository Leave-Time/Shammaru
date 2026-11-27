import { useEffect, useState } from 'react'
import { AlertTriangle, CheckCircle2, ChevronRight, Download, FolderOpen, GitBranch, Home, Menu, Minus, Moon, PanelRight, Plus, Search, Square, Sun, User, X } from 'lucide-react'
import { applyTheme } from '@/lib/themes'
import { debugTheme } from '@/lib/theme-debug'
import { PageTransition } from '@/components/motion/PageTransition'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Checkbox } from '@/components/ui/checkbox'
import { Sidebar } from './Sidebar'
import { loadDemo, type ExportRecord, type LocalProjectData, type Page, type Section, type Kind, type Problem } from './model'
import { ProblemWorkspace } from '../editor/ProblemWorkspace'
import { ProjectPages } from './ProjectPages'
import { AgentPanel } from '../agent/AgentPanel'
import { InteractiveGuide } from './InteractiveGuide'

export default function WorkspaceApp() {
  const [state,setState]=useState(loadDemo)
  const [project,setProject]=useState(state.projects[0].id)
  const [selected,setSelected]=useState(state.problems[0]?.id??'')
  const [page,setPage]=useState<Page>('home')
  const [closed,setClosed]=useState(true)
  const [section,setSection]=useState<Section>('statement')
  const [query,setQuery]=useState('')
  const [topbarSearch,setTopbarSearch]=useState('')
  const [ai,setAi]=useState(true)
  const [activeConversationId,setActiveConversationId]=useState<string | undefined>()
  const [menu,setMenu]=useState(false)
  const [guideStep,setGuideStep]=useState(() => { const saved = Number(localStorage.getItem('shammaru-tour-step')); return Number.isInteger(saved) && saved >= 0 && saved < 6 ? saved : 0 })
  const [guideOpen,setGuideOpen]=useState(false)
  const [theme,setTheme]=useState('dark')
  const [colorScheme,setColorScheme]=useState(()=>localStorage.getItem('shammaru-color-scheme')||'default')
  const [systemDark,setSystemDark]=useState(matchMedia('(prefers-color-scheme: dark)').matches)
  const [message,setMessage]=useState('')
  const [saveError,setSaveError]=useState(false)
  const [saveStatus,setSaveStatus]=useState<'idle'|'saving'|'saved'|'error'>('idle')
  const [localProjectPath,setLocalProjectPath]=useState<string|null>(null)
  const [recentReady,setRecentReady]=useState(!window.projectFiles?.loadRecentProjects)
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
  useEffect(()=>{
    if(!window.projectFiles?.loadRecentProjects) return
    void window.projectFiles.loadRecentProjects().then(recent=>{
      if(!recent.length) return
      setState(current=>({ ...current, projects: [...recent, ...current.projects.filter(project => !recent.some(item => item.path === project.path))] }))
    }).catch(()=>undefined).finally(()=>setRecentReady(true))
  },[])
  useEffect(()=>{
    if(!recentReady || !window.projectFiles?.saveRecentProjects) return
    const localProjects=state.projects.filter(item => /^(\/|[A-Za-z]:[\\/])/.test(item.path))
    void window.projectFiles.saveRecentProjects(localProjects).catch(()=>undefined)
  },[state.projects,recentReady])
  useEffect(()=>{try{localStorage.setItem('shammaru-preview-v1',JSON.stringify(state));setSaveError(false)}catch{setSaveError(true)}},[state])
  useEffect(()=>{
    if(!localProjectPath)return
    const projectRecord=state.projects.find(item=>item.id===project)
    if(!projectRecord || projectRecord.path!==localProjectPath)return
    const data:LocalProjectData={schemaVersion:1,project:projectRecord,problems:state.problems.filter(item=>item.project===project),contests:state.contests.filter(item=>item.project===project),commits:(state.commits??[]).filter(item=>item.project===project),exports:(state.exports??[]).filter(item=>item.project===project),agentConversations:(state.agentConversations??[]).filter(item=>item.project===project)}
    setSaveStatus('saving')
    const timer=window.setTimeout(()=>{
      void window.projectFiles?.saveProject(localProjectPath,data).then(()=>setSaveStatus('saved')).catch(error=>{setSaveStatus('error');setMessage(error instanceof Error?`本地项目保存失败：${error.message}`:'本地项目保存失败。')})
    },450)
    return()=>window.clearTimeout(timer)
  },[localProjectPath,project,state])
  useEffect(()=>{document.documentElement.classList.toggle('dark',dark)},[dark])
  useEffect(()=>{
    localStorage.setItem('shammaru-color-scheme',colorScheme)
    applyTheme(colorScheme,dark?'dark':'light')
    // 调试信息
    if (import.meta.env.DEV) {
      setTimeout(() => debugTheme(), 100)
    }
  },[colorScheme,dark])
  useEffect(()=>{const mq=matchMedia('(prefers-color-scheme: dark)');const handler=()=>setSystemDark(mq.matches);mq.addEventListener('change',handler);return()=>mq.removeEventListener('change',handler)},[])
  useEffect(()=>{const handle=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();if(closed){setMessage('请先打开项目，再搜索题目。');return}setPage('library');requestAnimationFrame(()=>document.querySelector<HTMLInputElement>('[aria-label="顶部搜索"]')?.focus())}};window.addEventListener('keydown',handle);return()=>window.removeEventListener('keydown',handle)},[closed])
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
    setPage(p);if(p==='home')setClosed(true);setMenu(false)
  }
  function selectProblem(id:string){setSelected(id);setPage('problem');setClosed(false);setMenu(false)}
  function selectProject(id:string){const record=state.projects.find(item=>item.id===id);if(record&&(/^(\/|[A-Za-z]:[\\/])/.test(record.path))){void openProjectFolder(record.path);return}setLocalProjectPath(null);setSaveStatus('idle');setProject(id);setActiveConversationId(state.agentConversations?.find(item=>item.project===id)?.id);setSelected(state.problems.find(p=>p.project===id)?.id??'');setPage('library');setClosed(false);setMenu(false)}
  function update(changes:Partial<Problem>){setState(s=>({...s,problems:s.problems.map(p=>p.id===selected?{...p,...changes}:p)}))}
  function create(){
    if(closed){setMessage('请先打开一个历史项目，再创建题目。');return}
    setName('');setDialog('problem')
  }
  async function submit(){
    if(dialog==='project'){
      if(window.projectFiles?.createFolder){
        try {
          const folder=await window.projectFiles.createFolder(name.trim())
          if(!folder)return
          const projectData=folder.project
          const record=projectData.project
          setState(current=>({...current,projects:[...current.projects,record]}))
          setProject(record.id);setSelected('');setLocalProjectPath(folder.path);setSaveStatus('saved');setClosed(false);setPage('library');setDialog(null);setMessage(`已创建本地项目：${record.name}`)
        } catch(error) {
          setMessage(error instanceof Error?`创建项目失败：${error.message}`:'创建项目失败。')
        }
        return
      }
      const id=crypto.randomUUID();setState(s=>({...s,projects:[...s.projects,{id,name:name.trim(),path:'此设备中的浏览器项目'}]}));setProject(id);setSelected('');setPage('library');setDialog(null)
      return
    }
    if(dialog==='problem'){const id=crypto.randomUUID();const p:Problem={id,project,title:name.trim(),slug:'problem-'+id.slice(0,6),kind,tags:[],time:1000,memory:256,format:'Markdown',statements:{'zh-CN':'## 题目描述\n\n从这里开始编写你的题目。\n\n## 输入格式\n\n## 输出格式\n\n## 数据范围\n'},code:'// 参考实现\n',sampleIn:'',sampleOut:'',count:0};setState(s=>({...s,problems:[...s.problems,p]}));selectProblem(id);setSection('statement')}
    if(dialog==='copy'&&copySource){const id=crypto.randomUUID();setState(s=>({...s,problems:[...s.problems,{...structuredClone(copySource),id,project:copyTarget,title:name.trim(),slug:copySource.slug+'-copy-'+id.slice(0,4)}]}));setMessage('已创建独立题目副本，可切换到目标项目查看。')}
    setDialog(null)
  }
  function openExport(){setExportAcknowledged(false);setDialog('export')}
  async function openProjectFolder(expectedPath?:string){
    if(!window.projectFiles){setMessage('本地项目目录只能在桌面应用中打开。');return}
    try {
      const folder=expectedPath ? await window.projectFiles.openRecent(expectedPath) : await window.projectFiles.openFolder()
      if(!folder)return
      const existing=state.projects.find(item=>item.path===folder.path)
      const disk=folder.project
      const projectRecord=disk?{...disk.project,path:folder.path}:existing??{id:crypto.randomUUID(),name:folder.name,path:folder.path}
      const id=projectRecord.id
      const projectData:LocalProjectData=disk??{schemaVersion:1,project:projectRecord,problems:[],contests:[],commits:[],exports:[]}
      const oldIds=new Set([existing?.id,id].filter((value):value is string=>Boolean(value)))
      setState(current=>({version:1,projects:[...current.projects.filter(item=>!oldIds.has(item.id)),projectRecord],problems:[...current.problems.filter(item=>!oldIds.has(item.project)),...projectData.problems.map(item=>({...item,project:id}))],contests:[...current.contests.filter(item=>!oldIds.has(item.project)),...projectData.contests.map(item=>({...item,project:id}))],commits:[...(current.commits??[]).filter(item=>!oldIds.has(item.project)),...projectData.commits.map(item=>({...item,project:id}))],exports:[...(current.exports??[]).filter(item=>!oldIds.has(item.project)),...projectData.exports.map(item=>({...item,project:id}))],agentConversations:[...(current.agentConversations??[]).filter(item=>!item.project || !oldIds.has(item.project)),...(projectData.agentConversations??[]).map(item=>({...item,project:id}))]}))
      setProject(id);setActiveConversationId(projectData.agentConversations?.[0]?.id);setSelected(projectData.problems[0]?.id??'');setLocalProjectPath(folder.path);setSaveStatus('saving');setClosed(false);setPage('library');setMenu(false);setMessage(disk?`已从本地恢复项目：${projectRecord.name}`:`已打开空项目：${folder.name}`)
    } catch(error) {
      setMessage(error instanceof Error?`无法打开项目：${error.message}`:'无法打开此项目。')
    }
  }
  function notify(message:string){
    if(message==='开始交互式引导'){setGuideStep(0);localStorage.setItem('shammaru-tour-step','0');setGuideOpen(true);return}
    if(message==='继续交互式引导'){setGuideOpen(true);return}
    if(message==='打开使用文档'){navigate('guide');return}
    if(message==='请选择要打开的本地项目目录。'){void openProjectFolder();return}
    setMessage(message)
  }
  async function download(){if(exportWarnings.length&&!exportAcknowledged){setMessage('请确认你了解当前导出仍是未验证草稿。');return}if(!localProjectPath||!window.projectFiles?.exportPackage){setMessage('请在桌面应用中打开本地项目后导出题包。');return}const verified=exportWarnings.length===0;const createdAt=new Date().toISOString();const projectProblems=state.problems.filter(p=>p.project===project);const contests=state.contests.filter(c=>c.project===project);const snapshot={kind:'shammaru-export-snapshot',schemaVersion:1,verified,target:exportTarget,createdAt,project:currentProject,problems:projectProblems.map((item,index)=>({...item,exportId:String.fromCharCode(65+index)})),contests,checks:exportChecks,capability:'已生成目标格式 ZIP 题包；请用目标平台校验后再发布'};try{const result=await window.projectFiles.exportPackage(localProjectPath,exportTarget,snapshot);if(!result){setMessage('已取消题包导出。');return}const record:ExportRecord={id:crypto.randomUUID(),project,target:exportTarget,createdAt,verified,problemCount:projectProblems.length};setState(s=>({...s,exports:[record,...(s.exports??[])]}));setDialog(null);setMessage(`题包已导出：${result.path}`)}catch(error){setMessage(error instanceof Error?`导出失败：${error.message}`:'导出失败。')}}
  return <div className={`app-shell ${ai&&!closed?'with-agent':''} ${menu?'menu-open':''} ${closed?'is-home':''}`}>
    <Sidebar state={state} project={project} selected={selected} page={page} query={query} setQuery={setQuery} navigate={navigate} selectProject={selectProject} selectProblem={selectProblem} create={create} addProject={()=>{setName('');setDialog('project')}} projectOpen={!closed} localProject={Boolean(localProjectPath)}/>
    <div className="main-column"><header className="topbar window-titlebar"><div className="topbar-brand"><span className="topbar-mark">sh</span><strong>shammaru</strong></div><Button className="mobile-menu" size="icon-sm" variant="ghost" aria-label="打开项目导航" onClick={()=>setMenu(v=>!v)}><Menu/></Button><div className="breadcrumb"><Button variant="ghost" size="icon-xs" aria-label="返回工作区首页" onClick={()=>navigate('home')}><Home/></Button><ChevronRight size={13}/><FolderOpen size={14}/><span>{closed?'工作区首页':currentProject.name}</span>{!closed&&<><ChevronRight size={13}/><span>{page==='problem'?problem?.title:'工作区'}</span></>}</div><div className="topbar-search"><Search size={14}/><Input aria-label="顶部搜索" value={topbarSearch} placeholder="搜索题目…" onChange={e=>{setTopbarSearch(e.target.value);setQuery(e.target.value);if(!closed)navigate('library')}} onKeyDown={e=>{if(e.key==='Escape'){setTopbarSearch('');setQuery('')}}}/><kbd>⌘ K</kbd></div><div className="topbar-actions"><Button variant="ghost" size="icon-sm" aria-label="切换主题" title={dark?'切换浅色主题':'切换深色主题'} onClick={()=>setTheme(dark?'light':'dark')}>{dark?<Moon size={15}/>:<Sun size={15}/>}</Button><Button variant="ghost" size="icon-sm" aria-label="用户菜单" title="用户菜单" onClick={()=>navigate('settings')}><User size={15}/></Button>{!closed&&<Badge variant="outline">{localProjectPath?'本地项目':'浏览器草稿'}</Badge>}{!closed&&<Button variant="ghost" size="sm" onClick={()=>navigate('history')}><GitBranch data-icon="inline-start"/>main</Button>}{!closed&&<Button variant="outline" size="sm" onClick={openExport}><Download data-icon="inline-start"/>导出</Button>}<Button aria-label="切换 AI 面板" variant={ai&&!closed?'secondary':'ghost'} size="icon-sm" onClick={()=>setAi(v=>!v)}><PanelRight/></Button>{!closed&&<Button variant="ghost" size="sm" className="close-project" onClick={()=>{setClosed(true);setPage('home');setAi(false);setMessage('项目已关闭，仍保留在最近项目中。')}}><X data-icon="inline-start"/>关闭项目</Button>}{hasWindowControls&&<div className="window-controls"><button className="window-control" aria-label="最小化窗口" onClick={()=>window.windowControls?.minimize()}><Minus size={14}/></button><button className="window-control" aria-label={windowMaximized?'还原窗口':'最大化窗口'} onClick={()=>window.windowControls?.toggleMaximize()}>{windowMaximized?<Square size={12}/>:<Square size={14}/>}</button><button className="window-control close" aria-label="关闭窗口" onClick={()=>window.windowControls?.close()}><X size={14}/></button></div>}</div></header>
      <main><PageTransition pageKey={closed&&page==='home'?'home':page==='problem'&&problem?`problem-${problem.id}`:`${page}-${project}`} mode="fade">{closed&&page==='home'?<ProjectPages page="home" state={state} project={project} query={query} selectProblem={selectProblem} selectProject={selectProject} create={create} change={setState} copy={()=>undefined} dark={dark} theme={theme} setTheme={setTheme} colorScheme={colorScheme} setColorScheme={setColorScheme} notice={notify} localProjectPath={localProjectPath}/>:page==='problem'&&problem?<ProblemWorkspace key={problem.id} problem={problem} update={update} dark={dark} section={section} setSection={setSection} notice={setMessage} projectPath={localProjectPath}/>:<ProjectPages key={`${page}-${project}`} page={page==='problem'?'library':page} state={state} project={project} query={query} selectProblem={selectProblem} selectProject={selectProject} create={create} change={setState} copy={p=>{setCopySource(p);setName(p.title+' · 副本');setCopyTarget(project);setDialog('copy')}} dark={dark} theme={theme} setTheme={setTheme} colorScheme={colorScheme} setColorScheme={setColorScheme} notice={notify} localProjectPath={localProjectPath}/>}</PageTransition></main>
      <footer className="statusbar"><span><GitBranch size={12}/>main<span className="status-dot"/>{localProjectPath?(saveStatus==='saving'?'本地文件保存中…':saveStatus==='error'?'本地文件保存失败':'本地文件已保存'):saveError?'浏览器草稿保存失败':'浏览器草稿已保存'}</span><span>{localProjectPath?'本地项目文件':'浏览器草稿 · AI 尚未配置'}<span>UTF-8</span></span></footer>
    </div>
    {ai&&!closed&&<AgentPanel problem={problem} projectFolder={localProjectPath??undefined} projectName={currentProject.name} dark={dark} conversations={(state.agentConversations??[]).filter(item=>item.project===project)} activeConversationId={activeConversationId} onNewConversation={()=>{const id=crypto.randomUUID();setActiveConversationId(id);setState(s=>({...s,agentConversations:[...(s.agentConversations??[]),{id,project,title:'新对话',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),messages:[]}]}))}} onSelectConversation={setActiveConversationId} onConversationUpdate={conversation=>setState(s=>({...s,agentConversations:[...(s.agentConversations??[]).filter(item=>item.id!==conversation.id),{...conversation,project}]}))} accept={(id,base,next)=>{const target=state.problems.find(p=>p.id===id);if(target?.statements['zh-CN']!==base){setMessage('题面已发生变化，请重新生成建议后审阅。');return}setState(s=>({...s,problems:s.problems.map(p=>p.id===id?{...p,statements:{...p.statements,'zh-CN':next}}:p)}));setMessage('已接受修改并保存。')}}/>}
    {guideOpen && <InteractiveGuide step={guideStep} setStep={step => { setGuideStep(step);localStorage.setItem('shammaru-tour-step',String(step)) }} pause={()=>setGuideOpen(false)} projectOpen={!closed} problem={problem} exported={(state.exports??[]).some(item=>item.project===project)} act={(step,secondary)=>{
      if(step===0){if(secondary){setName('');setDialog('project')}else void openProjectFolder();return}
      if(step===1){create();return}
      if(step===4){navigate('settings');return}
      if(closed){setMessage('请先打开项目。');return}
      if(step===5){openExport();return}
      if(!problem){setMessage('请先选择或创建一道题目。');return}
      selectProblem(problem.id);setSection(step===3?'tests':secondary?'metadata':'statement')
    }} />}
    {message&&<div className="feedback" role="status">{message}<Button variant="ghost" size="icon-xs" aria-label="关闭提示" onClick={()=>setMessage('')}><X/></Button></div>}
    <Dialog open={dialog!==null} onOpenChange={open=>{if(!open)setDialog(null)}}><DialogContent><DialogTitle>{dialog==='project'?'创建本地项目':dialog==='copy'?'复制到项目':dialog==='export'?'导出题包':'创建一道新题'}</DialogTitle><DialogDescription>{dialog==='project'?'选择父目录后，Shammaru 会创建项目目录并保存本地项目文件。':dialog==='export'?'选择目标格式后导出 ZIP 题包，并由系统选择保存位置。':'当前项目数据会自动保存到本地文件或浏览器草稿。'}</DialogDescription>{dialog==='export'?<FieldGroup><Field><FieldLabel htmlFor="export-target">目标格式</FieldLabel><NativeSelect id="export-target" value={exportTarget} onChange={e=>setExportTarget(e.target.value)}>{['Polygon','Codeforces','DOMjudge','ICPC problem package'].map(v=><NativeSelectOption key={v}>{v}</NativeSelectOption>)}</NativeSelect></Field><div className="export-check"><div className="export-check-summary"><Badge variant={exportWarnings.length?'outline':'secondary'}>{exportWarnings.length?`${exportWarnings.length} 项需确认`:'检查通过'}</Badge><span>{exportChecks.length-exportWarnings.length}/{exportChecks.length} 项通过</span></div><div className="export-check-list">{exportChecks.map(check=><div key={check.label} className={check.ok?'export-check-row':'export-check-row warning'}>{check.ok?<CheckCircle2 size={14}/>:<AlertTriangle size={14}/>}<span>{check.label}</span></div>)}</div>{exportWarnings.length>0&&<label className="export-acknowledge"><Checkbox checked={exportAcknowledged} onCheckedChange={value=>setExportAcknowledged(value===true)}/><span>我了解这将导出未验证草稿，检查结果会随题包保存。</span></label>}<p>请在目标平台导入并校验题包后再发布。</p></div></FieldGroup>:<FieldGroup><Field><FieldLabel htmlFor="new-name">{dialog==='project'?'项目名称':'题目名称'}</FieldLabel><Input id="new-name" autoFocus value={name} onChange={e=>setName(e.target.value)} placeholder={dialog==='project'?'例如：春季训练赛 2027':'给你的新想法起个名字'}/></Field>{dialog==='problem'&&<Field><FieldLabel htmlFor="kind">题型模板</FieldLabel><NativeSelect id="kind" value={kind} onChange={e=>setKind(e.target.value as Kind)}>{['传统题','交互题','通信题','函数接口题','输出题'].map(v=><NativeSelectOption key={v}>{v}</NativeSelectOption>)}</NativeSelect></Field>}{dialog==='copy'&&<Field><FieldLabel htmlFor="target-project">目标项目</FieldLabel><NativeSelect id="target-project" value={copyTarget} onChange={e=>setCopyTarget(e.target.value)}>{state.projects.map(p=><NativeSelectOption key={p.id} value={p.id}>{p.name}</NativeSelectOption>)}</NativeSelect></Field>}</FieldGroup>}<DialogFooter><Button variant="outline" onClick={()=>setDialog(null)}>取消</Button><Button disabled={dialog!=='export'&&!name.trim()||(dialog==='export'&&(exportWarnings.length>0&&!exportAcknowledged||!localProjectPath))} onClick={dialog==='export'?download:submit}>{dialog==='export'?<Download data-icon="inline-start"/>:<Plus data-icon="inline-start"/>}{dialog==='export'?'导出 ZIP 题包':dialog==='copy'?'创建独立副本':'创建'}</Button></DialogFooter></DialogContent></Dialog>
  </div>
}
