import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Settings, Shield, FileText, Zap, Code } from 'lucide-react'
import type { Format, Kind, Problem } from '@/features/workspace/model'
import './ConfigViewModern.css'

interface ConfigViewProps {
  problem: Problem
  onChange: (patch: Partial<Problem>) => void
}

const kinds: Kind[] = ['传统题', '交互题', '通信题', '函数接口题', '输出题']
const formats: Format[] = ['Markdown', 'LaTeX', 'Typst', '富文本']

const sections = [
  { id: 'basic', name: '基本信息', icon: FileText, description: '题目的基础信息' },
  { id: 'format', name: '格式设置', icon: Code, description: '题面格式与标签' },
  { id: 'resources', name: '资源限制', icon: Zap, description: '时间和内存限制' },
  { id: 'security', name: '安全设置', icon: Shield, description: '权限和访问控制' },
]

export function ConfigView({ problem, onChange }: ConfigViewProps) {
  const [activeSection, setActiveSection] = useState('basic')

  return (
    <div className="config-modern">
      {/* 左侧导航 */}
      <aside className="config-nav">
        <div className="config-nav-header">
          <Settings size={16} />
          <span>配置</span>
        </div>
        <nav className="config-nav-list">
          {sections.map((section) => {
            const Icon = section.icon
            return (
              <button
                key={section.id}
                className={`config-nav-item ${activeSection === section.id ? 'active' : ''}`}
                onClick={() => setActiveSection(section.id)}
              >
                <Icon size={16} className="config-nav-icon" />
                <div className="config-nav-text">
                  <strong>{section.name}</strong>
                  <small>{section.description}</small>
                </div>
              </button>
            )
          })}
        </nav>
      </aside>

      {/* 右侧内容 */}
      <div className="config-content">
        {/* 基本信息 */}
        {activeSection === 'basic' && (
          <div className="config-section">
            <div className="config-section-header">
              <div>
                <h2>基本信息</h2>
                <p>这些信息会随题包一起导出。</p>
              </div>
            </div>
            <FieldGroup className="config-fields">
                <Field>
                  <FieldLabel htmlFor="cfg-title">题目标题</FieldLabel>
                  <FieldDescription>题目的正式名称，应简洁明了。</FieldDescription>
                  <Input
                    id="cfg-title"
                    value={problem.title}
                    onChange={(e) => onChange({ title: e.target.value })}
                    placeholder="如：星轨之间"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="cfg-slug">短名标识</FieldLabel>
                  <FieldDescription>用于目录名和导出文件名，建议使用英文。</FieldDescription>
                  <Input
                    id="cfg-slug"
                    className="font-mono"
                    value={problem.slug}
                    onChange={(e) => onChange({ slug: e.target.value })}
                    placeholder="如：star_path"
                  />
                </Field>
              </FieldGroup>
          </div>
        )}

        {/* 格式设置 */}
        {activeSection === 'format' && (
          <div className="config-section">
            <div className="config-section-header">
              <div>
                <h2>格式设置</h2>
                <p>选择题面格式和分类标签。</p>
              </div>
            </div>
            <FieldGroup className="config-fields">
                <Field>
                  <FieldLabel htmlFor="cfg-kind">题目类型</FieldLabel>
                  <FieldDescription>选择最符合该题的类型分类。</FieldDescription>
                  <NativeSelect
                    id="cfg-kind"
                    value={problem.kind}
                    onChange={(e) => onChange({ kind: e.target.value as Kind })}
                  >
                    {kinds.map((kind) => (
                      <NativeSelectOption key={kind} value={kind}>
                        {kind}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </Field>
                <Field>
                  <FieldLabel htmlFor="cfg-format">题面格式</FieldLabel>
                  <FieldDescription>题面使用的标记语言或格式。</FieldDescription>
                  <NativeSelect
                    id="cfg-format"
                    value={problem.format}
                    onChange={(e) => onChange({ format: e.target.value as Format })}
                  >
                    {formats.map((format) => (
                      <NativeSelectOption key={format} value={format}>
                        {format}
                      </NativeSelectOption>
                    ))}
                  </NativeSelect>
                </Field>
                <Field className="config-field-full">
                  <FieldLabel htmlFor="cfg-tags">标签</FieldLabel>
                  <FieldDescription>用逗号分隔的关键词，帮助分类和搜索。</FieldDescription>
                  <Input
                    id="cfg-tags"
                    value={problem.tags.join(', ')}
                    onChange={(e) =>
                      onChange({ tags: e.target.value.split(/[,，]\s*/).filter(Boolean) })
                    }
                    placeholder="如：最短路, 图论, DP"
                  />
                </Field>
              </FieldGroup>
          </div>
        )}

        {/* 资源限制 */}
        {activeSection === 'resources' && (
          <div className="config-section">
            <div className="config-section-header">
              <div>
                <h2>资源限制</h2>
                <p>设置时间和内存的限制。</p>
              </div>
            </div>
            <FieldGroup className="config-fields">
                <Field>
                  <FieldLabel htmlFor="cfg-time">时间限制</FieldLabel>
                  <FieldDescription>单个测试的最大运行时间（毫秒）。</FieldDescription>
                  <div className="config-input-with-unit">
                    <Input
                      id="cfg-time"
                      type="number"
                      min={100}
                      step={100}
                      value={problem.time}
                      onChange={(e) => onChange({ time: Number(e.target.value) })}
                    />
                    <span className="config-unit">ms</span>
                  </div>
                </Field>
                <Field>
                  <FieldLabel htmlFor="cfg-memory">内存限制</FieldLabel>
                  <FieldDescription>单个进程的最大内存使用（MiB）。</FieldDescription>
                  <div className="config-input-with-unit">
                    <Input
                      id="cfg-memory"
                      type="number"
                      min={16}
                      step={16}
                      value={problem.memory}
                      onChange={(e) => onChange({ memory: Number(e.target.value) })}
                    />
                    <span className="config-unit">MiB</span>
                  </div>
                </Field>
              </FieldGroup>

            {/* 预设快速选择 */}
            <div className="config-preset-section">
              <h3>预设配置</h3>
              <div className="config-presets">
                <button className="config-preset" onClick={() => onChange({ time: 1000, memory: 256 })}>
                  <span>通常</span>
                  <small>1s / 256M</small>
                </button>
                <button className="config-preset" onClick={() => onChange({ time: 2000, memory: 512 })}>
                  <span>宽松</span>
                  <small>2s / 512M</small>
                </button>
                <button className="config-preset" onClick={() => onChange({ time: 500, memory: 64 })}>
                  <span>紧张</span>
                  <small>500ms / 64M</small>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 安全设置 */}
        {activeSection === 'security' && (
          <div className="config-section">
            <div className="config-section-header">
              <div>
                <h2>安全设置</h2>
                <p>管理题目的可见性和访问权限。</p>
              </div>
            </div>
            <FieldGroup className="config-fields">
                <Field>
                  <FieldLabel>题目状态</FieldLabel>
                  <FieldDescription>草稿状态下仅本人可见。</FieldDescription>
                  <div className="config-radio-group">
                    <label className="config-radio">
                      <input type="radio" defaultChecked />
                      <span>
                        <strong>开发中</strong>
                        <small>私密 · 仅本人可见</small>
                      </span>
                    </label>
                    <label className="config-radio">
                      <input type="radio" />
                      <span>
                        <strong>已发布</strong>
                        <small>公开 · 所有人可见</small>
                      </span>
                    </label>
                  </div>
                </Field>
              </FieldGroup>
          </div>
        )}
      </div>
    </div>
  )
}
