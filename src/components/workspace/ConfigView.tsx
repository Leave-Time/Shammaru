import { Input } from '@/components/ui/input'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import type { Format, Kind, Problem } from '@/features/workspace/model'

interface ConfigViewProps {
  problem: Problem
  onChange: (patch: Partial<Problem>) => void
}

const kinds: Kind[] = ['传统题', '交互题', '通信题', '函数接口题', '输出题']
const formats: Format[] = ['Markdown', 'LaTeX', 'Typst', '富文本']

export function ConfigView({ problem, onChange }: ConfigViewProps) {
  return (
    <div className="config-scroll">
      <div className="config-form">
        <FieldSet>
          <FieldLegend>基本信息</FieldLegend>
          <FieldDescription>这些信息会随题包一起导出。</FieldDescription>
          <FieldGroup className="config-grid">
            <Field>
              <FieldLabel htmlFor="cfg-title">标题</FieldLabel>
              <Input id="cfg-title" value={problem.title} onChange={(e) => onChange({ title: e.target.value })} />
            </Field>
            <Field>
              <FieldLabel htmlFor="cfg-slug">短名</FieldLabel>
              <Input id="cfg-slug" className="font-mono" value={problem.slug} onChange={(e) => onChange({ slug: e.target.value })} />
              <FieldDescription>用作目录名和导出文件名。</FieldDescription>
            </Field>
            <Field>
              <FieldLabel htmlFor="cfg-kind">题目类型</FieldLabel>
              <NativeSelect id="cfg-kind" value={problem.kind} onChange={(e) => onChange({ kind: e.target.value as Kind })}>
                {kinds.map((kind) => <NativeSelectOption key={kind} value={kind}>{kind}</NativeSelectOption>)}
              </NativeSelect>
            </Field>
            <Field>
              <FieldLabel htmlFor="cfg-format">题面格式</FieldLabel>
              <NativeSelect id="cfg-format" value={problem.format} onChange={(e) => onChange({ format: e.target.value as Format })}>
                {formats.map((format) => <NativeSelectOption key={format} value={format}>{format}</NativeSelectOption>)}
              </NativeSelect>
            </Field>
            <Field className="config-span">
              <FieldLabel htmlFor="cfg-tags">标签</FieldLabel>
              <Input
                id="cfg-tags"
                value={problem.tags.join(', ')}
                onChange={(e) => onChange({ tags: e.target.value.split(/[,，]\s*/).filter(Boolean) })}
              />
              <FieldDescription>用逗号分隔。</FieldDescription>
            </Field>
          </FieldGroup>
        </FieldSet>

        <FieldSet>
          <FieldLegend>资源限制</FieldLegend>
          <FieldGroup className="config-grid">
            <Field>
              <FieldLabel htmlFor="cfg-time">时间限制（ms）</FieldLabel>
              <Input id="cfg-time" type="number" min={100} step={100} value={problem.time} onChange={(e) => onChange({ time: Number(e.target.value) })} />
            </Field>
            <Field>
              <FieldLabel htmlFor="cfg-memory">内存限制（MiB）</FieldLabel>
              <Input id="cfg-memory" type="number" min={16} step={16} value={problem.memory} onChange={(e) => onChange({ memory: Number(e.target.value) })} />
            </Field>
          </FieldGroup>
        </FieldSet>
      </div>
    </div>
  )
}
