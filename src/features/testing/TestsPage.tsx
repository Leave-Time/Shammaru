import { useState } from 'react'
import { AlertCircle, CircleDashed, CheckCircle2, Clock3, FlaskConical, Play, Plus, Trash2, XCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/ui/dialog'
import { findSubtaskDependencyCycle, type Problem, type Subtask, type TestCase } from '../workspace/model'

type RunResult = { id: string; status: 'passed' | 'wrong-answer' | 'runtime-error' | 'time-limit'; timeMs: number; actual: string; error?: string }

export function TestsPage({ problem, update, projectPath }: { problem: Problem; update: (changes: Partial<Problem>) => void; projectPath: string | null }) {
  const [page, setPage] = useState(0)
  const [showForm, setShowForm] = useState(false)
  const [group, setGroup] = useState('基础数据')
  const [source, setSource] = useState<TestCase['source']>('手写数据')
  const [input, setInput] = useState('')
  const [expected, setExpected] = useState('')
  const [confirmRun, setConfirmRun] = useState(false)
  const [running, setRunning] = useState(false)
  const tests = problem.tests ?? []
  const reference = problem.resources?.find(resource => resource.role === '参考实现')
  const language = reference?.language ?? 'C++'
  const [subtasks, setSubtasks] = useState<Subtask[]>(() => problem.subtasks ?? [{ id: crypto.randomUUID(), name: '基础测试', testIds: [], dependsOn: [] }])
  const [runResults, setRunResults] = useState<RunResult[]>(() => tests.flatMap(test => test.lastStatus ? [{ id: test.id, status: test.lastStatus, timeMs: test.lastTimeMs ?? 0, actual: '', ...(test.lastError ? { error: test.lastError } : {}) }] : []))
  const [runError, setRunError] = useState('')
  const groups = Array.from(new Set(['基础数据', '边界条件', '随机数据', ...tests.map(test => test.group)]))
  const rows = tests.slice(page * 20, (page + 1) * 20).map((test, index) => ({ index: page * 20 + index, test }))
  const results = new Map(runResults.map(result => [result.id, result]))
  const passed = runResults.filter(result => result.status === 'passed').length
  const failed = runResults.filter(result => result.status !== 'passed').length
  const canRun = Boolean(problem.kind === '传统题' && projectPath && window.projectFiles?.runTests && problem.code.trim() && tests.length > 0 && !running)
  const dependencyCycle = findSubtaskDependencyCycle(subtasks)

  function addTest() {
    if (!input.trim()) return
    update({ tests: [...tests, { id: crypto.randomUUID(), group, source, input, expected }], count: tests.length + 1 })
    setInput('')
    setExpected('')
    setShowForm(false)
    setPage(Math.floor(tests.length / 20))
  }

  function removeTest(id: string) {
    const next = tests.filter(test => test.id !== id)
    update({ tests: next, count: next.length })
    setRunResults(results => results.filter(result => result.id !== id))
  }

  function updateSubtasks(next: Subtask[]) { setSubtasks(next); update({ subtasks: next }) }

  async function runTests() {
    if (!projectPath || !window.projectFiles?.runTests) return
    setConfirmRun(false)
    setRunning(true)
    setRunError('')
    setRunResults([])
    try {
      const nextResults = await window.projectFiles.runTests(projectPath, reference?.content ?? problem.code, tests, problem.time, language)
      setRunResults(nextResults)
      update({ tests: tests.map(test => {
        const result = nextResults.find(item => item.id === test.id)
        return result ? { ...test, lastStatus: result.status, lastTimeMs: result.timeMs, lastError: result.error } : test
      }) })
    } catch (error) {
      setRunResults([])
      setRunError(error instanceof Error ? error.message : '测试运行失败。')
    } finally {
      setRunning(false)
    }
  }

  function resultLabel(result: RunResult | undefined) {
    if (!result) return <span className="result muted"><CircleDashed />未运行</span>
    if (result.status === 'passed') return <span className="result passed"><CheckCircle2 />通过</span>
    if (result.status === 'wrong-answer') return <span className="result failed"><XCircle />答案错误</span>
    if (result.status === 'time-limit') return <span className="result failed"><Clock3 />运行超时</span>
    return <span className="result failed"><AlertCircle />运行错误</span>
  }

  return <div className="content-scroll">
    <div className="page-toolbar">
      <div><h2>测试数据</h2><p className="muted">管理输入与期望输出，并运行参考程序检查答案。</p></div>
      <div className="flex gap-2">
        <Button variant="outline" onClick={() => setShowForm(value => !value)}><Plus data-icon="inline-start" />新建测试点</Button>
        <Button disabled={!canRun} title={problem.kind !== '传统题' ? '当前运行器仅支持传统题' : !projectPath ? '请先打开本地项目' : !tests.length ? '请先添加测试点' : !problem.code.trim() ? '请先编写参考程序' : undefined} onClick={() => setConfirmRun(true)}><Play data-icon="inline-start" />{running ? '运行中…' : '运行测试'}</Button>
      </div>
    </div>
    {!projectPath && <div className="demo-banner"><FlaskConical size={15} />打开本地项目后，可在确认执行后使用本机 C++ 工具链运行参考程序。</div>}
    {problem.kind !== '传统题' && <div className="demo-banner"><FlaskConical size={15} />当前题型需要专用的交互、通信或函数接口判定流程，暂不能使用标准输入输出运行器。</div>}
    {runError && <div className="demo-banner" role="alert"><AlertCircle size={15} />{runError}</div>}
    {showForm && <section className="test-editor">
      <div className="test-editor-head"><h2>新建测试点</h2><Badge variant="outline">自动保存</Badge></div>
      <div className="test-editor-fields">
        <NativeSelect aria-label="测试组" value={group} onChange={event => setGroup(event.target.value)}>{groups.map(item => <NativeSelectOption key={item}>{item}</NativeSelectOption>)}</NativeSelect>
        <NativeSelect aria-label="测试数据来源" value={source} onChange={event => setSource(event.target.value as TestCase['source'])}><NativeSelectOption value="手写数据">手写数据</NativeSelectOption><NativeSelectOption value="生成器">生成器</NativeSelectOption></NativeSelect>
        <Input aria-label="测试组名称" value={group} onChange={event => setGroup(event.target.value)} placeholder="测试组名称" />
      </div>
      <div className="test-editor-grid"><Textarea aria-label="测试输入" value={input} onChange={event => setInput(event.target.value)} placeholder="输入数据" /><Textarea aria-label="期望输出" value={expected} onChange={event => setExpected(event.target.value)} placeholder="期望输出（可留空）" /></div>
      <div className="test-editor-actions"><span className="muted">生成器测试点可先录入数据，生成器执行配置稍后补充。</span><Button disabled={!input.trim()} onClick={addTest}><Plus data-icon="inline-start" />添加测试点</Button></div>
    </section>}
    <div className="test-summary"><div><strong>{tests.length.toLocaleString()}</strong><span>测试点</span></div><div><strong>{runResults.length ? passed.toLocaleString() : '—'}</strong><span>通过</span></div><div><strong>{runResults.length ? failed.toLocaleString() : '—'}</strong><span>未通过</span></div><div><strong>{groups.filter(item => tests.some(test => test.group === item)).length}</strong><span>已使用测试组</span></div></div>
    <section className="subtask-panel"><div className="subtask-panel-head"><div><h3>子任务与依赖</h3><p className="muted">只用于组织测试组和前置关系，不设置分值。</p></div><Button size="sm" variant="outline" onClick={() => updateSubtasks([...subtasks, { id: crypto.randomUUID(), name: `子任务 ${subtasks.length + 1}`, testIds: [], dependsOn: subtasks.length ? [subtasks[subtasks.length - 1].id] : [] }])}><Plus data-icon="inline-start" />添加子任务</Button></div>{dependencyCycle.length > 0 && <p className="field-help" role="alert">检测到依赖环：{dependencyCycle.join(' → ')}。请修改依赖关系后再保存。</p>}{subtasks.map((subtask, index) => <div className="subtask-row" key={subtask.id}><Input aria-label={`子任务 ${index + 1} 名称`} value={subtask.name} onChange={event => updateSubtasks(subtasks.map(item => item.id === subtask.id ? { ...item, name: event.target.value } : item))} /><NativeSelect aria-label={`${subtask.name}前置子任务`} value={subtask.dependsOn[0] ?? 'none'} onChange={event => updateSubtasks(subtasks.map(item => item.id === subtask.id ? { ...item, dependsOn: event.target.value === 'none' ? [] : [event.target.value] } : item))}><NativeSelectOption value="none">无前置子任务</NativeSelectOption>{subtasks.filter(item => item.id !== subtask.id).map(item => <NativeSelectOption key={item.id} value={item.id}>{item.name}</NativeSelectOption>)}</NativeSelect><Button size="icon-sm" variant="ghost" aria-label={`删除${subtask.name}`} disabled={subtasks.length <= 1} onClick={() => updateSubtasks(subtasks.filter(item => item.id !== subtask.id).map(item => ({ ...item, dependsOn: item.dependsOn.filter(id => id !== subtask.id) })))}><Trash2 /></Button></div>)}</section>
    <Table>
      <TableHeader><TableRow><TableHead>测试点</TableHead><TableHead>分组</TableHead><TableHead>来源</TableHead><TableHead>结果</TableHead><TableHead>耗时</TableHead><TableHead>操作</TableHead></TableRow></TableHeader>
      <TableBody>{rows.map(({ index, test }) => {
        const result = results.get(test.id)
        return <TableRow key={test.id}>
          <TableCell className="mono">{String(index + 1).padStart(3, '0')}.in</TableCell>
          <TableCell>{test.group}</TableCell>
          <TableCell className="muted">{test.source}</TableCell>
          <TableCell>
            {resultLabel(result)}
            {result?.error && <details className="test-result-detail"><summary>查看详情</summary><pre>{result.error}{result.actual ? `\n\n程序输出：\n${result.actual}` : ''}</pre></details>}
          </TableCell>
          <TableCell className="mono muted">{result ? `${result.timeMs} ms` : '—'}</TableCell>
          <TableCell><Button variant="ghost" size="icon-sm" aria-label={`删除第${index + 1}个测试点`} onClick={() => removeTest(test.id)}><Trash2 /></Button></TableCell>
        </TableRow>
      })}</TableBody>
    </Table>
    {tests.length === 0 && <p className="muted py-8 text-center">还没有测试点。添加输入数据和期望输出后，即可运行参考程序进行检查。</p>}
    <div className="pagination"><span className="muted">{tests.length ? `${page * 20 + 1}–${Math.min((page + 1) * 20, tests.length)} / ${tests.length.toLocaleString()} 个测试点` : '暂无测试点'}</span><Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(value => value - 1)}>上一页</Button><Button variant="outline" size="sm" disabled={(page + 1) * 20 >= tests.length} onClick={() => setPage(value => value + 1)}>下一页</Button></div>
    <div className="subtask-note"><Badge variant="outline">子任务</Badge><span>基础测试 → 边界验证 → 完整测试</span><p className="muted">前置子任务通过后依赖才满足。初版不包含分值或总分。</p></div>
    <Dialog open={confirmRun} onOpenChange={setConfirmRun}>
      <DialogContent><DialogTitle>在本机运行参考程序？</DialogTitle><DialogDescription>Shammaru 将使用本机 {language} 工具链编译并运行当前参考程序，依次处理 {tests.length.toLocaleString()} 个测试点。程序会在你的账户权限下运行，可能访问本机文件或网络；请仅运行你信任的代码。每个测试点最长运行 {Math.min(10000, Math.max(250, problem.time * 2))} ms，超时后会终止进程。</DialogDescription><DialogFooter><Button variant="outline" onClick={() => setConfirmRun(false)}>取消</Button><Button onClick={() => void runTests()}><Play data-icon="inline-start" />确认并运行</Button></DialogFooter></DialogContent>
    </Dialog>
  </div>
}
