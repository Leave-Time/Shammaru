import { useEffect, useState } from 'react'
import { ArrowRight, Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, CardFooter } from '@/components/ui/card'
import { useModelSettings } from '../agent/modelSettings'
import type { Problem } from './model'

const steps = [
  { title: '打开一个项目', description: '项目保存题目、代码、测试数据和组卷。打开已有目录，或创建一个新项目。', action: '打开本地项目' },
  { title: '创建或选择一道题', description: '新建题目时选择题型模板；也可以从左侧选择现有题目继续。', action: '创建题目' },
  { title: '编写题面与样例', description: '题面页编辑描述；题目配置页填写输入输出样例、时间和内存限制。', action: '前往题面' },
  { title: '添加测试数据', description: '先手写一个测试点，或进入生成方案选择生成器、填写参数脚本。参数指南有完整例子。', action: '前往测试数据' },
  { title: '连接 AI 模型（可选）', description: '填写 API 地址并保存 API Key，应用自动获取模型列表。选择模型后，可在 AI 面板内切换。', action: '前往模型设置' },
  { title: '检查并导出', description: '导出前检查题面、样例和参考代码。导出时会保留检查结果；目标平台题包仍需校验。', action: '打开导出检查' },
]

export function InteractiveGuide({ step, setStep, pause, projectOpen, problem, exported, act }: { step: number; setStep: (step: number) => void; pause: () => void; projectOpen: boolean; problem?: Problem; exported: boolean; act: (step: number, secondary?: boolean) => void }) {
  const [settings] = useModelSettings()
  const [credentials, setCredentials] = useState(false)
  useEffect(() => {
    const refresh = () => { void window.projectFiles?.credentialsStatus().then(setCredentials).catch(() => setCredentials(false)) }
    refresh(); window.addEventListener('shammaru-credentials-changed', refresh)
    return () => window.removeEventListener('shammaru-credentials-changed', refresh)
  }, [])
  const ready = [projectOpen, projectOpen && Boolean(problem), projectOpen && Boolean(problem?.statements['zh-CN']?.trim() && problem.sampleIn.trim() && problem.sampleOut.trim()), projectOpen && Boolean(problem?.tests?.length), Boolean(credentials && settings.endpoint && settings.model), projectOpen && exported][step]
  const current = steps[step]
  return <aside className="interactive-guide" aria-labelledby="interactive-guide-title">
    <Card size="sm"><CardHeader><CardTitle id="interactive-guide-title">{current.title}</CardTitle><CardDescription>出题引导 · {step + 1}/{steps.length}</CardDescription><CardAction><Button variant="ghost" size="icon-xs" aria-label="暂停引导" onClick={pause}><X /></Button></CardAction></CardHeader>
      <CardContent><p>{current.description}</p><div className="flex gap-2 flex-wrap mt-3"><Button size="sm" onClick={() => act(step)}>{current.action}<ArrowRight data-icon="inline-end" /></Button>{step === 0 && <Button variant="outline" size="sm" onClick={() => act(0, true)}>新建项目</Button>}{step === 2 && <Button variant="outline" size="sm" onClick={() => act(2, true)}>填写样例</Button>}</div><p className="mt-3" role="status"><Badge variant={ready ? 'secondary' : 'outline'}>{ready ? <><Check data-icon="inline-start" />已满足此步骤</> : '等待完成操作'}</Badge></p></CardContent>
      <CardFooter className="gap-2 flex-wrap"><Button variant="ghost" size="sm" disabled={step === 0} onClick={() => setStep(step - 1)}>上一步</Button><Button variant="ghost" size="sm" onClick={() => step === steps.length - 1 ? pause() : setStep(step + 1)}>暂时跳过</Button><Button className="ml-auto" size="sm" disabled={!ready} onClick={() => step === steps.length - 1 ? pause() : setStep(step + 1)}>{step === steps.length - 1 ? '完成引导' : '下一步'}</Button></CardFooter>
    </Card>
  </aside>
}
