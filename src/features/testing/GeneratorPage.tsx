import { lazy, Suspense, useState } from 'react'
import { ArrowLeft, Code2, Play, Plus, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from '@/components/ui/dialog'
import type { GeneratorConfig, Problem } from '../workspace/model'
import { buildGenerationPlan } from './generation'
import { GeneratorHelp } from './GeneratorHelp'
const CodeEditor = lazy(() => import('../editor/CodeEditor'))

export function GeneratorPage({ problem, update, projectPath, dark, back }: { problem: Problem; update: (changes: Partial<Problem>) => void; projectPath: string | null; dark: boolean; back: () => void }) {
  const generators = (problem.resources ?? []).filter(resource => resource.role === '生成器')
  const [config, setConfig] = useState<GeneratorConfig>(() => problem.generator ?? { resourceId: generators[0]?.id, count: 1, startIndex: (problem.tests?.length ?? 0) + 1, group: '随机数据', arguments: '["{index}"]' })
  const [editSource, setEditSource] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [running, setRunning] = useState(false)
  const [message, setMessage] = useState('')
  const generator = generators.find(item => item.id === config.resourceId)
  let plan: ReturnType<typeof buildGenerationPlan> = []; let error = ''
  try { plan = buildGenerationPlan(config) } catch (failure) { error = failure instanceof Error ? failure.message : '参数无效。' }
  function createGenerator() {
    const id = crypto.randomUUID()
    update({ resources: [...(problem.resources ?? [{ id: 'main', role: '参考实现', path: 'solutions/main.cpp', language: 'C++', content: problem.code }]), { id, role: '生成器', path: `generators/generator-${generators.length + 1}.py`, language: 'Python', content: 'import random\nimport sys\n\nseed = int(sys.argv[1]) if len(sys.argv) > 1 else 1\nrandom.seed(seed)\nprint(random.randint(1, 100))\n' }] })
    setConfig(current => ({ ...current, resourceId: id })); setEditSource(true)
  }
  async function generate() {
    if (!generator || !projectPath || !window.projectFiles?.runGenerator) return
    setConfirm(false); setRunning(true); setMessage('')
    try {
      const output = await window.projectFiles.runGenerator(projectPath, generator.content, plan.map(item => item.arguments), generator.language)
      const next = [...(problem.tests ?? []), ...output.map((input, index) => ({ id: crypto.randomUUID(), group: config.group.trim(), source: '生成器' as const, input, expected: '', generation: { resourceId: generator.id, arguments: plan[index].arguments, index: plan[index].index } }))]
      update({ generator: config, tests: next, count: next.length }); back()
    } catch (failure) { setMessage(failure instanceof Error ? failure.message : '生成失败。') }
    finally { setRunning(false) }
  }
  return <div className="content-scroll generator-page">
    <div className="page-toolbar"><div><Button variant="ghost" size="sm" disabled={running} onClick={back}><ArrowLeft data-icon="inline-start" />返回测试数据</Button><h2>生成方案</h2></div><Button variant="outline" disabled={running || Boolean(error) || !generator || !config.group.trim()} onClick={() => { update({ generator: config }); setMessage('生成方案已保存。') }}><Save data-icon="inline-start" />保存方案</Button></div>
    <FieldGroup className="generator-settings">
      <Field><FieldLabel>生成器资源</FieldLabel><div className="flex gap-2"><Select disabled={running} value={generator?.id ?? null} onValueChange={value => setConfig(current => ({ ...current, resourceId: value ?? undefined }))}><SelectTrigger aria-label="生成器资源" className="w-full"><SelectValue placeholder="选择生成器">{generator ? `${generator.path} · ${generator.language}` : null}</SelectValue></SelectTrigger><SelectContent><SelectGroup>{generators.map(item => <SelectItem key={item.id} value={item.id}>{item.path} · {item.language}</SelectItem>)}</SelectGroup></SelectContent></Select><Button variant="outline" disabled={running} onClick={createGenerator}><Plus data-icon="inline-start" />新建</Button><Button variant="outline" disabled={!generator || running} onClick={() => setEditSource(value => !value)}><Code2 data-icon="inline-start" />源码</Button></div></Field>
      <Field><FieldLabel htmlFor="generation-group">测试组</FieldLabel><Input id="generation-group" disabled={running} value={config.group} onChange={event => setConfig({ ...config, group: event.target.value })} /></Field>
      <Field><FieldLabel htmlFor="generation-count">脚本重复次数</FieldLabel><Input id="generation-count" disabled={running} type="number" min={1} max={10000} value={config.count} onChange={event => setConfig({ ...config, count: Number(event.target.value) })} /></Field>
      <Field><FieldLabel htmlFor="generation-index">起始编号</FieldLabel><Input id="generation-index" disabled={running} type="number" min={1} value={config.startIndex} onChange={event => setConfig({ ...config, startIndex: Number(event.target.value) })} /></Field>
    </FieldGroup>
    {editSource && generator && <section className="generation-editor"><header><h3>{generator.path}</h3><span className="muted">{generator.language}</span></header><Suspense fallback={<p>加载编辑器…</p>}><CodeEditor dark={dark} language={generator.language === 'C++' ? 'cpp' : generator.language.toLowerCase()} value={generator.content} onChange={running ? undefined : content => update({ resources: problem.resources?.map(item => item.id === generator.id ? { ...item, content } : item) })} /></Suspense></section>}
    <div className="generation-help-actions"><GeneratorHelp /><Button variant="ghost" size="sm" disabled={running} onClick={() => setConfig(current => ({ ...current, arguments: [current.arguments.trimEnd(), '["{index}"]'].filter(Boolean).join('\n') }))}><Plus data-icon="inline-start" />追加种子参数示例</Button><Button variant="ghost" size="sm" disabled={running} onClick={() => setConfig(current => ({ ...current, arguments: [current.arguments.trimEnd(), '[]'].filter(Boolean).join('\n') }))}><Plus data-icon="inline-start" />追加无参数调用</Button></div>
    <p className="field-help">每行代表一次调用，只填写参数，不填写程序名称。参数含义由生成器源码决定；种子示例适用于这里新建的 Python 模板。</p>
    <section className="generation-editor"><header><h3>参数脚本</h3><span className="muted">每行一个 JSON 字符串数组 · {'{index}'} 自动替换为编号</span></header><Suspense fallback={<p>加载编辑器…</p>}><CodeEditor dark={dark} language="plaintext" value={config.arguments} onChange={running ? undefined : value => setConfig({ ...config, arguments: value })} /></Suspense></section>
    {error && <p role="alert" className="field-help">{error}</p>}
    {message && <p role="status">{message}</p>}
    <section className="generation-preview"><h3>生成计划 · {plan.length} 个测试点</h3>{plan.slice(0, 5).map(item => <div key={item.index}><span className="mono">{String(item.index).padStart(3, '0')}.in</span><code>{JSON.stringify(item.arguments)}</code></div>)}{plan.length > 5 && <p className="muted">另有 {plan.length - 5} 个测试点</p>}</section>
    <div className="test-editor-actions"><span className="muted">追加到当前题目 · 期望输出留空</span><Button disabled={running || !generator || !config.group.trim() || Boolean(error) || !projectPath || !window.projectFiles?.runGenerator} onClick={() => setConfirm(true)}><Play data-icon="inline-start" />{running ? '正在生成…' : '生成测试数据'}</Button></div>
    {!projectPath && <p className="field-help">打开本地项目后可运行生成器。</p>}
    <Dialog open={confirm} onOpenChange={setConfirm}><DialogContent><DialogTitle>运行生成器？</DialogTitle><DialogDescription>将使用本机 {generator?.language} 工具链执行 {generator?.path}，追加 {plan.length} 个测试点到“{config.group}”。代码以当前账户权限运行，每次最多 10 秒；全部成功后才保存数据。</DialogDescription><DialogFooter><Button variant="outline" onClick={() => setConfirm(false)}>取消</Button><Button onClick={() => void generate()}><Play data-icon="inline-start" />确认生成</Button></DialogFooter></DialogContent></Dialog>
  </div>
}
