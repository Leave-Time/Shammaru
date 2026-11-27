import { useState } from 'react'
import { Play, Plus, Wand2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { Problem, TestCase } from '@/features/workspace/model'

interface TestsViewProps {
  problem: Problem
}

const statusLabel: Record<NonNullable<TestCase['lastStatus']>, string> = {
  passed: 'AC',
  'wrong-answer': 'WA',
  'runtime-error': 'RE',
  'time-limit': 'TLE',
}

// 示例数据只记录了数量，没有 tests 时按数量生成占位行
function getTests(problem: Problem): TestCase[] {
  if (problem.tests?.length) return problem.tests
  return Array.from({ length: problem.count }, (_, i) => ({
    id: `t${i + 1}`,
    group: i < 2 ? 'samples' : i < problem.count / 2 ? 'subtask1' : 'subtask2',
    source: i < 2 ? '手写数据' : '生成器',
    input: i === 0 ? problem.sampleIn : '',
    expected: i === 0 ? problem.sampleOut : '',
    lastStatus: i === 5 ? 'wrong-answer' : i < 8 ? 'passed' : undefined,
    lastTimeMs: i < 8 ? 12 + i * 37 : undefined,
  }))
}

export function TestsView({ problem }: TestsViewProps) {
  const tests = getTests(problem)
  const [selectedId, setSelectedId] = useState(tests[0]?.id)
  const selected = tests.find((t) => t.id === selectedId)
  const passed = tests.filter((t) => t.lastStatus === 'passed').length
  const failed = tests.filter((t) => t.lastStatus && t.lastStatus !== 'passed').length

  return (
    <div className="view">
      <div className="view-toolbar">
        <span className="view-toolbar-title">{tests.length} 个测试点</span>
        <span className="view-toolbar-meta">
          <span className="text-ok">{passed} 通过</span>
          {failed > 0 && <span className="text-bad"> · {failed} 失败</span>}
          {' · '}{tests.length - passed - failed} 未运行
        </span>
        <div className="view-toolbar-end">
          <Button variant="ghost" size="sm"><Plus data-icon="inline-start" />手写数据</Button>
          <Button variant="ghost" size="sm"><Wand2 data-icon="inline-start" />生成器</Button>
          <Button variant="outline" size="sm"><Play data-icon="inline-start" />全部运行</Button>
        </div>
      </div>

      <ResizablePanelGroup orientation="vertical" className="view-body">
        <ResizablePanel defaultSize="60" minSize="25">
          <div className="tests-table">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">#</TableHead>
                  <TableHead>分组</TableHead>
                  <TableHead>来源</TableHead>
                  <TableHead>结果</TableHead>
                  <TableHead className="text-right">用时</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tests.map((test, i) => (
                  <TableRow
                    key={test.id}
                    data-state={test.id === selectedId ? 'selected' : undefined}
                    onClick={() => setSelectedId(test.id)}
                    className="cursor-pointer"
                  >
                    <TableCell className="tests-mono">{String(i + 1).padStart(2, '0')}</TableCell>
                    <TableCell>{test.group}</TableCell>
                    <TableCell className="text-muted-foreground">{test.source}</TableCell>
                    <TableCell>
                      {test.lastStatus ? (
                        <Badge variant={test.lastStatus === 'passed' ? 'secondary' : 'destructive'}>
                          {statusLabel[test.lastStatus]}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="tests-mono text-right">
                      {test.lastTimeMs !== undefined ? `${test.lastTimeMs} ms` : '—'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel minSize="20">
          <div className="tests-detail">
            <section>
              <h3>输入</h3>
              <pre>{selected?.input || '（由生成器产生，运行后可查看）'}</pre>
            </section>
            <section>
              <h3>期望输出</h3>
              <pre>{selected?.expected || '（运行参考实现后生成）'}</pre>
            </section>
          </div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
