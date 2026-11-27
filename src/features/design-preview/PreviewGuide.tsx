import { ExternalLink, Palette, Layout, Settings, Eye } from 'lucide-react'
import './PreviewGuide.css'

export default function PreviewGuide() {
  const previews = [
    {
      title: '🎨 风格系统验证',
      description: '完整的色彩、排版、组件、动画、间距和布局规范展示',
      url: '?style-validation=1',
      highlights: [
        '色彩系统（深色+浅色）',
        '7 个排版级别',
        '组件变体展示',
        '5 个动画时序',
        '间距系统',
        '响应式布局',
        '主题切换',
      ],
    },
    {
      title: '🖼️ 完整设计预览',
      description: 'IDE 风格的工作区布局，包含所有交互元素',
      url: '?design-preview=1',
      highlights: [
        '导航轨 + 树形菜单',
        '主编辑工作区',
        'Agent 智能面板',
        '标签页与工具栏',
        '代码编辑器示例',
        '测试运行器',
        '命令面板',
      ],
    },
    {
      title: '🧭 顶部导航栏',
      description: '标题栏组件展示与交互演示',
      url: '?topbar=1',
      highlights: ['导航栏样式', '快捷键提示', '搜索框', '设置按钮'],
    },
  ]

  return (
    <div className="preview-guide">
      {/* Header */}
      <header className="pg-header">
        <div className="header-content">
          <h1>Shammaru UI 预览中心</h1>
          <p>设计系统验证与交互演示</p>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="pg-tabs">
        <button className="tab-btn active">
          <Eye size={16} />
          所有预览
        </button>
      </nav>

      {/* Preview Grid */}
      <main className="pg-main">
        <div className="preview-grid">
          {previews.map((preview, idx) => (
            <a
              key={idx}
              href={preview.url}
              className="preview-card"
              target="_blank"
              rel="noopener noreferrer"
            >
              <div className="card-header">
                <h2>{preview.title}</h2>
                <ExternalLink size={16} className="external-icon" />
              </div>
              <p className="card-description">{preview.description}</p>
              <div className="card-highlights">
                {preview.highlights.map((highlight, i) => (
                  <span key={i} className="highlight-badge">
                    {highlight}
                  </span>
                ))}
              </div>
              <button className="card-action">
                打开预览 →
              </button>
            </a>
          ))}
        </div>

        {/* Quick Stats */}
        <section className="quick-stats">
          <h2>设计系统概览</h2>
          <div className="stats-grid">
            <div className="stat-box">
              <Palette size={24} />
              <div>
                <h3>色彩系统</h3>
                <p>10 个色彩令牌 × 2 种主题</p>
              </div>
            </div>
            <div className="stat-box">
              <Layout size={24} />
              <div>
                <h3>布局网格</h3>
                <p>IDE 风格 + 4 个响应式断点</p>
              </div>
            </div>
            <div className="stat-box">
              <Settings size={24} />
              <div>
                <h3>组件库</h3>
                <p>基于 shadcn/ui 的现代设计</p>
              </div>
            </div>
          </div>
        </section>

        {/* Documentation Links */}
        <section className="doc-links">
          <h2>相关文档</h2>
          <div className="links-grid">
            <a href="../DESIGN_DRAFT_v2.md" className="doc-link">
              <span>📄</span>
              <h3>完整设计规范</h3>
              <p>9 章节详细设计文档</p>
            </a>
            <a href="../DESIGN_VERIFICATION_CHECKLIST.md" className="doc-link">
              <span>✅</span>
              <h3>实现检查表</h3>
              <p>完整的验证清单</p>
            </a>
            <a href="../DESIGN_SUMMARY.md" className="doc-link">
              <span>📋</span>
              <h3>项目总结</h3>
              <p>设计方案与路线图</p>
            </a>
          </div>
        </section>

        {/* Getting Started */}
        <section className="getting-started">
          <h2>快速开始</h2>
          <div className="steps">
            <div className="step">
              <div className="step-number">1</div>
              <div>
                <h3>启动开发服务器</h3>
                <code>npm run dev:web</code>
              </div>
            </div>
            <div className="step">
              <div className="step-number">2</div>
              <div>
                <h3>打开预览页面</h3>
                <code>http://localhost:5173?style-validation=1</code>
              </div>
            </div>
            <div className="step">
              <div className="step-number">3</div>
              <div>
                <h3>切换主题</h3>
                <p>右上角按钮快速切换深色/浅色</p>
              </div>
            </div>
            <div className="step">
              <div className="step-number">4</div>
              <div>
                <h3>查看规范</h3>
                <p>导航栏切换不同的设计要素</p>
              </div>
            </div>
          </div>
        </section>

        {/* Key Features */}
        <section className="key-features">
          <h2>核心特性</h2>
          <div className="features-list">
            <div className="feature-item">
              <span className="feature-icon">🎯</span>
              <div>
                <h3>IDE 风格布局</h3>
                <p>参考 VS Code、Zed、JetBrains Fleet 的现代设计模式</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🌙</span>
              <div>
                <h3>深色/浅色主题</h3>
                <p>深色为主，浅色精心调整，完全兼容深色主题</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="feature-icon">⚡</span>
              <div>
                <h3>流畅动画</h3>
                <p>精心设计的时序（100–180ms），提供优雅的交互反馈</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🎨</span>
              <div>
                <h3>单一交互色</h3>
                <p>蓝色为唯一交互色，绿/琥珀/红用于语义反馈</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="feature-icon">📱</span>
              <div>
                <h3>响应式设计</h3>
                <p>支持从桌面到手机的 4 个断点适配</p>
              </div>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🧩</span>
              <div>
                <h3>现代组件库</h3>
                <p>基于 shadcn/ui，最小化美学，消隐于内容后</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="pg-footer">
        <p>Shammaru UI 设计系统 · 完整设计规范与交互验证</p>
        <p>
          📖 查看完整文档：
          <a href="../DESIGN_DRAFT_v2.md">设计规范</a> ·
          <a href="../DESIGN_SUMMARY.md">项目总结</a>
        </p>
      </footer>
    </div>
  )
}
