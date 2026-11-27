import { useState } from 'react'
import {
  Copy,
  Check,
  Moon,
  Sun,
  AlertCircle,
  CheckCircle2,
  Clock,
  ZapOff,
} from 'lucide-react'
import './StyleValidation.css'

interface ColorToken {
  name: string
  value: string
  role: string
  usage: string
}

const darkTheme: ColorToken[] = [
  { name: 'canvas', value: '#0f1117', role: '应用背景', usage: '主背景色' },
  { name: 'surface', value: '#161b22', role: '面板背景', usage: '卡片、弹出窗' },
  { name: 'surface-2', value: '#21262d', role: 'hover 状态', usage: '交互反馈' },
  { name: 'border', value: '#30363d', role: '分隔线', usage: '边框、分隔' },
  { name: 'text', value: '#c9d1d9', role: '主文本', usage: '正文内容' },
  { name: 'muted', value: '#8b949e', role: '辅助文本', usage: '注释、提示' },
  { name: 'accent', value: '#58a6ff', role: '交互 - 蓝色', usage: '按钮、链接、强调' },
  { name: 'success', value: '#3fb950', role: '测试通过', usage: '成功状态' },
  { name: 'warning', value: '#d29922', role: '待确认', usage: '警告状态' },
  { name: 'danger', value: '#f85149', role: '失败', usage: '错误状态' },
]

const lightTheme: ColorToken[] = [
  { name: 'canvas', value: '#ffffff', role: '应用背景', usage: '主背景色' },
  { name: 'surface', value: '#f6f8fa', role: '面板背景', usage: '卡片、弹出窗' },
  { name: 'surface-2', value: '#eaeef2', role: 'hover 状态', usage: '交互反馈' },
  { name: 'border', value: '#d0d7de', role: '分隔线', usage: '边框、分隔' },
  { name: 'text', value: '#24292f', role: '主文本', usage: '正文内容' },
  { name: 'muted', value: '#57606a', role: '辅助文本', usage: '注释、提示' },
  { name: 'accent', value: '#0969da', role: '交互 - 蓝色', usage: '按钮、链接、强调' },
  { name: 'success', value: '#1a7f37', role: '测试通过', usage: '成功状态' },
  { name: 'warning', value: '#9e6a03', role: '待确认', usage: '警告状态' },
  { name: 'danger', value: '#da3633', role: '失败', usage: '错误状态' },
]

const typographyScales = [
  { name: 'Display', size: '28px', weight: 700, lineHeight: 1.2 },
  { name: 'Heading 1', size: '22px', weight: 650, lineHeight: 1.3 },
  { name: 'Heading 2', size: '18px', weight: 620, lineHeight: 1.35 },
  { name: 'Heading 3', size: '14px', weight: 600, lineHeight: 1.4 },
  { name: 'Body', size: '12px', weight: 400, lineHeight: 1.5 },
  { name: 'Caption', size: '10px', weight: 400, lineHeight: 1.4 },
  { name: 'Code', size: '11px', weight: 400, lineHeight: 1.7, family: 'monospace' },
]

const animations = [
  { name: '面板打开/关闭', duration: '180ms', easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
  { name: '标签页切换', duration: '140ms', easing: 'ease-out' },
  { name: '行悬停', duration: '100ms', easing: 'ease-out' },
  { name: '任务进度', duration: '1.4s', easing: 'linear' },
  { name: '通知滑入', duration: '180ms', easing: 'ease-out' },
]

function ColorSwatch({ token, theme }: { token: ColorToken; theme: 'dark' | 'light' }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = () => {
    navigator.clipboard.writeText(token.value)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <div className={`color-swatch theme-${theme}`}>
      <div
        className="swatch-box"
        style={{ backgroundColor: token.value }}
        onClick={handleCopy}
        title="点击复制"
      />
      <div className="swatch-info">
        <div className="swatch-name">{token.name}</div>
        <div className="swatch-role">{token.role}</div>
        <div className="swatch-value">{token.value}</div>
        <div className="swatch-usage">{token.usage}</div>
      </div>
      {copied && <Check size={14} className="copied-icon" />}
    </div>
  )
}

export default function StyleValidation() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [expandedSection, setExpandedSection] = useState<string>('colors')

  return (
    <div className={`style-validation theme-${theme}`}>
      {/* Header */}
      <header className="sv-header">
        <div className="header-content">
          <h1>Shammaru UI 设计系统验证</h1>
          <p>完整的色彩、排版、组件和动画规范展示</p>
        </div>
        <button
          className="theme-toggle"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        >
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          <span>{theme === 'dark' ? '浅色模式' : '深色模式'}</span>
        </button>
      </header>

      {/* Navigation */}
      <nav className="sv-nav">
        <button
          className={expandedSection === 'colors' ? 'active' : ''}
          onClick={() => setExpandedSection('colors')}
        >
          色彩系统
        </button>
        <button
          className={expandedSection === 'typography' ? 'active' : ''}
          onClick={() => setExpandedSection('typography')}
        >
          排版
        </button>
        <button
          className={expandedSection === 'components' ? 'active' : ''}
          onClick={() => setExpandedSection('components')}
        >
          组件
        </button>
        <button
          className={expandedSection === 'animations' ? 'active' : ''}
          onClick={() => setExpandedSection('animations')}
        >
          动画
        </button>
        <button
          className={expandedSection === 'spacing' ? 'active' : ''}
          onClick={() => setExpandedSection('spacing')}
        >
          间距
        </button>
        <button
          className={expandedSection === 'layout' ? 'active' : ''}
          onClick={() => setExpandedSection('layout')}
        >
          布局
        </button>
      </nav>

      {/* Main Content */}
      <main className="sv-main">
        {/* Colors Section */}
        {expandedSection === 'colors' && (
          <section className="sv-section">
            <h2>色彩系统</h2>
            <p className="section-description">
              两套完整的色彩方案，深色为主，浅色精心调整。单一蓝色为交互色，其他颜色仅用于语义反馈。
            </p>

            <div className="theme-group">
              <h3>深色主题（默认）</h3>
              <div className="color-grid">
                {darkTheme.map((token) => (
                  <ColorSwatch key={token.name} token={token} theme="dark" />
                ))}
              </div>
            </div>

            <div className="theme-group">
              <h3>浅色主题</h3>
              <div className="color-grid">
                {lightTheme.map((token) => (
                  <ColorSwatch key={token.name} token={token} theme="light" />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Typography Section */}
        {expandedSection === 'typography' && (
          <section className="sv-section">
            <h2>排版系统</h2>
            <p className="section-description">
              清晰的排版层级，基于 Geist 与 Noto Sans CJK SC。代码块使用 JetBrains Mono。
            </p>

            <div className="typography-grid">
              {typographyScales.map((scale) => (
                <div key={scale.name} className="typography-item">
                  <div className="typo-label">{scale.name}</div>
                  <div
                    className="typo-sample"
                    style={{
                      fontSize: scale.size,
                      fontWeight: scale.weight,
                      lineHeight: scale.lineHeight,
                      fontFamily: scale.family || 'inherit',
                    }}
                  >
                    {scale.name === 'Code'
                      ? 'const message = "Hello";'
                      : 'The quick brown fox jumps'}
                  </div>
                  <div className="typo-specs">
                    {scale.size} · Weight {scale.weight} · Line {scale.lineHeight}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Components Section */}
        {expandedSection === 'components' && (
          <section className="sv-section">
            <h2>组件库</h2>
            <p className="section-description">
              基于 shadcn/ui 的现代组件设计。所有组件采用最小化美学，消隐于内容后。
            </p>

            <div className="component-showcase">
              <div className="component-group">
                <h3>按钮</h3>
                <div className="button-variants">
                  <button className="btn btn-primary">
                    <Check size={14} />
                    确认
                  </button>
                  <button className="btn btn-primary" disabled>
                    禁用状态
                  </button>
                  <button className="btn btn-ghost">
                    <AlertCircle size={14} />
                    Ghost 按钮
                  </button>
                  <button className="btn btn-icon">
                    <Copy size={16} />
                  </button>
                </div>
              </div>

              <div className="component-group">
                <h3>徽章</h3>
                <div className="badge-variants">
                  <span className="badge badge-success">
                    <CheckCircle2 size={12} />
                    通过 32
                  </span>
                  <span className="badge badge-warning">
                    <Clock size={12} />
                    待运行 3
                  </span>
                  <span className="badge badge-danger">
                    <AlertCircle size={12} />
                    失败 1
                  </span>
                  <span className="badge badge-muted">
                    <ZapOff size={12} />
                    禁用
                  </span>
                </div>
              </div>

              <div className="component-group">
                <h3>输入框</h3>
                <div className="input-variants">
                  <input
                    type="text"
                    className="input-field"
                    placeholder="请输入题目名称…"
                  />
                  <textarea
                    className="input-field textarea"
                    placeholder="输入建议或问题…"
                    rows={3}
                  />
                </div>
              </div>

              <div className="component-group">
                <h3>标签页</h3>
                <div className="tabs-demo">
                  <button className="tab-trigger active">题面</button>
                  <button className="tab-trigger">解法</button>
                  <button className="tab-trigger">测试</button>
                  <button className="tab-trigger">配置</button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Animations Section */}
        {expandedSection === 'animations' && (
          <section className="sv-section">
            <h2>动画时序</h2>
            <p className="section-description">
              精心设计的动画时序，提供流畅的交互反馈，增强用户体验。
            </p>

            <div className="animation-demos">
              {animations.map((anim) => (
                <div key={anim.name} className="animation-demo">
                  <div className="animation-info">
                    <h4>{anim.name}</h4>
                    <div className="animation-specs">
                      <span>时长: {anim.duration}</span>
                      <span>缓动: {anim.easing}</span>
                    </div>
                  </div>
                  <div className="animation-preview">
                    <div
                      className="animation-box"
                      style={{
                        animation: `demo-${anim.name.split('/')[0].toLowerCase().replace(/\s+/g, '-')} ${anim.duration} ${anim.easing} infinite`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Spacing Section */}
        {expandedSection === 'spacing' && (
          <section className="sv-section">
            <h2>间距系统</h2>
            <p className="section-description">
              基于 4px 基准的间距标度，确保视觉和谐一致。
            </p>

            <div className="spacing-grid">
              {[4, 8, 12, 16, 20, 24, 28, 32].map((value) => (
                <div key={value} className="spacing-item">
                  <div
                    className="spacing-box"
                    style={{ width: `${value * 3}px`, height: `${value * 3}px` }}
                  />
                  <div className="spacing-label">{value}px</div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Layout Section */}
        {expandedSection === 'layout' && (
          <section className="sv-section">
            <h2>布局网格</h2>
            <p className="section-description">
              现代 IDE 风格布局，充分利用屏幕空间，支持响应式适配。
            </p>

            <div className="layout-sections">
              <div className="layout-section">
                <h3>主布局</h3>
                <div className="layout-diagram">
                  <div className="layout-bar" style={{ height: '48px' }}>
                    <span>标题栏 48px</span>
                  </div>
                  <div className="layout-row">
                    <div className="layout-bar" style={{ width: '48px' }}>
                      <span>轨 48px</span>
                    </div>
                    <div className="layout-bar" style={{ width: '280px' }}>
                      <span>树 280px</span>
                    </div>
                    <div className="layout-bar" style={{ flex: 1 }}>
                      <span>编辑区 弹性</span>
                    </div>
                    <div className="layout-bar" style={{ width: '320px' }}>
                      <span>Agent 320px</span>
                    </div>
                  </div>
                  <div className="layout-bar" style={{ height: '32px' }}>
                    <span>状态栏 32px</span>
                  </div>
                </div>
              </div>

              <div className="layout-section">
                <h3>响应式断点</h3>
                <table className="responsive-table">
                  <thead>
                    <tr>
                      <th>宽度</th>
                      <th>布局</th>
                      <th>说明</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>≥1280px</td>
                      <td>4 列</td>
                      <td>轨 + 树 + 编辑 + Agent</td>
                    </tr>
                    <tr>
                      <td>960–1279px</td>
                      <td>3 列</td>
                      <td>轨 + 树 + 编辑（Agent 为叠加抽屉）</td>
                    </tr>
                    <tr>
                      <td>700–959px</td>
                      <td>2 列</td>
                      <td>轨 + 编辑（树为侧滑面板）</td>
                    </tr>
                    <tr>
                      <td>&lt;700px</td>
                      <td>1 列</td>
                      <td>全屏工作表模式</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
