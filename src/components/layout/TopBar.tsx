import { useState } from 'react'
import { Moon, Sun, User, Minus, Square, X as XIcon, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import './TopBar.css'

interface TopBarProps {
  projectPath?: string[]
  currentProblem?: string
  theme: 'light' | 'dark' | 'system'
  onThemeChange: (theme: 'light' | 'dark' | 'system') => void
  onSearch?: (query: string) => void
  isDark: boolean
}

export function TopBar({
  projectPath = ['autumn-2026', 'star-trails'],
  currentProblem,
  theme,
  onThemeChange,
  onSearch,
  isDark,
}: TopBarProps) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && onSearch) {
      onSearch(searchQuery)
    }
  }

  // 获取系统主题
  const getThemeIcon = () => {
    if (theme === 'system') {
      return isDark ? <Moon size={16} /> : <Sun size={16} />
    }
    return theme === 'light' ? <Sun size={16} /> : <Moon size={16} />
  }

  return (
    <header className="topbar">
      {/* 左侧：Logo + 面包屑 */}
      <div className="topbar-left">
        <div className="topbar-logo">
          <div className="logo-badge">sh</div>
          <span className="logo-text">Shammaru</span>
        </div>

        {/* 面包屑导航 */}
        <div className="topbar-breadcrumb">
          {projectPath && projectPath.length > 0 && (
            <>
              <span className="breadcrumb-icon">/</span>
              {projectPath.map((segment, idx) => (
                <span key={idx} className="breadcrumb-segment">
                  {segment}
                  {idx < projectPath.length - 1 && (
                    <span className="breadcrumb-separator">/</span>
                  )}
                </span>
              ))}
            </>
          )}
          {currentProblem && (
            <>
              <span className="breadcrumb-separator">/</span>
              <span className="breadcrumb-current">{currentProblem}</span>
            </>
          )}
        </div>
      </div>

      {/* 中间：搜索框 */}
      <div className="topbar-search-container">
        {searchOpen ? (
          <div className="topbar-search-input-wrapper">
            <Search size={14} className="search-icon" />
            <Input
              autoFocus
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearch}
              onBlur={() => {
                if (!searchQuery) setSearchOpen(false)
              }}
              className="topbar-search-input"
            />
            <kbd className="search-hint">⌘K</kbd>
          </div>
        ) : (
          <Button
            variant="ghost"
            size="sm"
            className="topbar-search-button"
            onClick={() => setSearchOpen(true)}
          >
            <Search size={14} />
            <span className="hidden lg:inline text-xs text-muted-foreground">
              Search...
            </span>
            <kbd className="ml-auto">⌘K</kbd>
          </Button>
        )}
      </div>

      {/* 右侧：工具按钮 */}
      <div className="topbar-right">
        {/* 主题切换 */}
        <div className="topbar-theme-menu">
          <Button
            variant="ghost"
            size="icon-sm"
            className="h-8 w-8"
            onClick={() => {
              const themes = ['light', 'dark', 'system'] as const
              const currentIdx = themes.indexOf(theme)
              const nextIdx = (currentIdx + 1) % themes.length
              onThemeChange(themes[nextIdx])
            }}
            title={`Theme: ${theme}`}
          >
            {getThemeIcon()}
          </Button>
        </div>

        {/* 用户菜单 */}
        <Button variant="ghost" size="icon-sm" className="h-8 w-8">
          <User size={14} />
        </Button>

        {/* Electron 窗口控制 */}
        <div className="topbar-window-controls">
          <Button
            variant="ghost"
            size="icon-sm"
            className="h-8 w-8 window-btn"
            title="Minimize"
          >
            <Minus size={12} />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            className="h-8 w-8 window-btn"
            title="Maximize"
          >
            <Square size={12} />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            className="h-8 w-8 window-btn close-btn"
            title="Close"
          >
            <XIcon size={12} />
          </Button>
        </div>
      </div>
    </header>
  )
}
