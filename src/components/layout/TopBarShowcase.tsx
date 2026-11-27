import { useState } from 'react'
import { TopBar } from '@/components/layout/TopBar'

export default function TopBarShowcase() {
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>('dark')
  const [isDark, setIsDark] = useState(true)

  // 监听系统主题偏好
  useState(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const handler = () => setIsDark(mq.matches)
    mq.addEventListener('change', handler)
    return () => mq.removeEventListener('change', handler)
  })

  const handleThemeChange = (newTheme: 'light' | 'dark' | 'system') => {
    setTheme(newTheme)
    // 模拟主题切换
    if (newTheme === 'light') {
      document.documentElement.classList.add('light')
      setIsDark(false)
    } else if (newTheme === 'dark') {
      document.documentElement.classList.remove('light')
      setIsDark(true)
    } else {
      // 系统主题
      const systemDark = matchMedia('(prefers-color-scheme: dark)').matches
      if (systemDark) {
        document.documentElement.classList.remove('light')
      } else {
        document.documentElement.classList.add('light')
      }
      setIsDark(systemDark)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--canvas, #0d0e12)' }}>
      {/* 全局 CSS 变量设置 */}
      <style>{`
        :root {
          --canvas: #0d0e12;
          --surface: #14161b;
          --surface-hover: #1c1f26;
          --border: #282d38;
          --foreground: #e8eaed;
          --muted: #9ca3af;
          --accent: #4f9eff;
        }

        :root.light {
          --canvas: #ffffff;
          --surface: #f9fafb;
          --surface-hover: #f3f4f6;
          --border: #e5e7eb;
          --foreground: #111827;
          --muted: #6b7280;
          --accent: #2563eb;
        }
      `}</style>

      <TopBar
        projectPath={['autumn-2026', 'star-trails']}
        currentProblem="星轨之间"
        theme={theme}
        onThemeChange={handleThemeChange}
        isDark={isDark}
        onSearch={(query) => console.log('Search:', query)}
      />

      {/* 演示内容 */}
      <div style={{ padding: '40px 20px', color: 'var(--foreground)' }}>
        <h1 style={{ fontSize: '24px', marginBottom: '20px', fontWeight: 600 }}>
          TopBar 预览
        </h1>

        <div style={{ display: 'grid', gap: '30px' }}>
          <div>
            <h2 style={{ fontSize: '16px', marginBottom: '12px' }}>当前主题</h2>
            <p>主题: {theme}</p>
            <p>系统深色: {isDark ? '是' : '否'}</p>
          </div>

          <div>
            <h2 style={{ fontSize: '16px', marginBottom: '12px' }}>功能演示</h2>
            <ul style={{ listStyle: 'disc', paddingLeft: '20px', lineHeight: '1.8' }}>
              <li>点击右侧月亮/太阳按钮切换主题</li>
              <li>点击搜索框或按 ⌘K 打开搜索</li>
              <li>面包屑导航显示当前位置</li>
              <li>右侧有用户菜单和窗口控制</li>
            </ul>
          </div>

          <div>
            <h2 style={{ fontSize: '16px', marginBottom: '12px' }}>设计特点</h2>
            <ul style={{ listStyle: 'disc', paddingLeft: '20px', lineHeight: '1.8' }}>
              <li>✓ 深色/浅色主题完整支持</li>
              <li>✓ 响应式设计（移动/平板/桌面）</li>
              <li>✓ Electron 集成（可拖动标题栏）</li>
              <li>✓ 快捷键提示（⌘K）</li>
              <li>✓ 高对比度（WCAG AA+）</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
