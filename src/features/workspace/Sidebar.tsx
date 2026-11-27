import { BookOpen, ChevronDown, FileText, FolderOpen, GitBranch, Home, Layers, Library, Plus, Search, Settings2, Sparkles, TestTube2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { DemoState, Page } from './model'

export function Sidebar({ state, project, selected, page, query, setQuery, navigate, selectProject, selectProblem, create, addProject, projectOpen, localProject }: { state: DemoState; project: string; selected: string; page: Page; query: string; setQuery: (v: string) => void; navigate: (p: Page) => void; selectProject: (id: string) => void; selectProblem: (id: string) => void; create: () => void; addProject: () => void; projectOpen: boolean; localProject: boolean }) {
  return <>
    <aside className="workspace-rail" aria-label="全局导航">
      <button className="workspace-rail-logo" aria-label="Shammaru"><span>sh</span></button>
      <div className="workspace-rail-items">
        <Button size="icon-sm" variant={page === 'home' ? 'secondary' : 'ghost'} aria-label="工作区首页" onClick={() => navigate('home')}><Home /></Button>
        <Button size="icon-sm" variant={page === 'library' || page === 'problem' ? 'secondary' : 'ghost'} aria-label="题库概览" onClick={() => navigate('library')} disabled={!projectOpen}><Library /></Button>
        <Button size="icon-sm" variant={page === 'contests' ? 'secondary' : 'ghost'} aria-label="比赛组卷" onClick={() => navigate('contests')} disabled={!projectOpen}><TestTube2 /></Button>
        <Button size="icon-sm" variant={page === 'history' ? 'secondary' : 'ghost'} aria-label="版本管理" onClick={() => navigate('history')} disabled={!projectOpen}><GitBranch /></Button>
      </div>
      <div className="workspace-rail-bottom">
        <Button size="icon-sm" variant={page === 'settings' ? 'secondary' : 'ghost'} aria-label="工作区设置" onClick={() => navigate('settings')}><Settings2 /></Button>
        <span className="workspace-rail-avatar">L</span>
      </div>
    </aside>
    <aside className="workspace-sidebar">
    <div className="brand"><span className="brand-mark"><Layers size={19}/></span><strong>shammaru</strong><span className="brand-caption">出题工作台</span></div>
    <div className="sidebar-search"><Search size={15}/><Input aria-label="搜索题目" disabled={!projectOpen} value={query} onChange={e => {setQuery(e.target.value); navigate('library')}} placeholder={projectOpen ? '搜索题目…' : '打开项目后搜索题目…'}/><kbd>⌘ K</kbd></div>
    <nav className="sidebar-nav" aria-label="工作区导航">
      <div className="sidebar-nav-heading">NAVIGATE</div>
      <Button variant={page === 'home' ? 'secondary' : 'ghost'} onClick={() => navigate('home')}><Home data-icon="inline-start"/>工作区首页</Button>
      <Button disabled={!projectOpen} variant={page === 'library' ? 'secondary' : 'ghost'} onClick={() => navigate('library')}><Library data-icon="inline-start"/>题库概览<span className="nav-count">{state.problems.filter(p=>p.project === project).length}</span></Button>
      <Button disabled={!projectOpen} variant={page === 'contests' ? 'secondary' : 'ghost'} onClick={() => navigate('contests')}><Layers data-icon="inline-start"/>比赛组卷</Button>
      <Button disabled={!projectOpen} variant={page === 'history' ? 'secondary' : 'ghost'} onClick={() => navigate('history')}><GitBranch data-icon="inline-start"/>版本管理</Button>
    </nav>
    <div className="sidebar-label">{projectOpen ? '当前项目' : '历史项目'}<Button size="icon-xs" variant="ghost" aria-label="添加项目" onClick={addProject}><Plus/></Button></div>
    <div className="project-tree">{state.projects.map(p => <div key={p.id}>
      <Button className="project-row" variant="ghost" onClick={() => selectProject(p.id)}><ChevronDown data-icon="inline-start" className={p.id === project ? '' : '-rotate-90'}/><FolderOpen data-icon="inline-start"/>{p.name}</Button>
      {projectOpen && p.id === project && <div className="problem-tree">{state.problems.filter(item=>item.project===p.id).map((item, i) => <Button key={item.id} variant={selected===item.id && page==='problem' ? 'secondary' : 'ghost'} onClick={() => selectProblem(item.id)} className="problem-row"><FileText data-icon="inline-start"/><span className="truncate">{item.title}</span><span className="tree-letter">{String.fromCharCode(65+i)}</span></Button>)}<Button variant="ghost" className="new-problem" onClick={create}><Plus data-icon="inline-start"/>新建题目</Button></div>}
    </div>)}</div>
    <div className="sidebar-bottom"><div className="local-note"><span className="status-dot"/>{localProject?'本机项目':'此设备中的浏览器项目'}<span>{localProject?'项目文件自动保存':'浏览器草稿保存'}</span></div><Button variant="ghost" onClick={() => navigate('guide')}><BookOpen data-icon="inline-start"/>文档与使用引导</Button><div className="profile"><span className="avatar">L</span><div>本地工作区<small>让好题目从这里开始</small></div><Sparkles size={15}/></div></div>
  </aside>
  </>
}
