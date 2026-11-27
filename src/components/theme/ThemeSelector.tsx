import { Check } from 'lucide-react'
import { themes } from '@/lib/themes'
import '../../styles/theme-preview.css'

interface ThemeSelectorProps {
  currentTheme: string
  onThemeChange: (themeId: string) => void
  isDark: boolean
}

export function ThemeSelector({ currentTheme, onThemeChange, isDark }: ThemeSelectorProps) {
  return (
    <div className="theme-preview-grid">
      {themes.map((theme) => (
        <button
          key={theme.id}
          className={`theme-preview-card ${currentTheme === theme.id ? 'active' : ''}`}
          onClick={() => onThemeChange(theme.id)}
          type="button"
        >
          <div className="theme-preview-header">
            <div>
              <div className="theme-preview-name">{theme.name}</div>
              <div className="theme-preview-description">{theme.description}</div>
            </div>
            {currentTheme === theme.id && <Check size={20} />}
          </div>
          <div className="theme-preview-colors">
            <div
              className="theme-preview-color"
              style={{ backgroundColor: theme.colors[isDark ? 'dark' : 'light'].primary }}
              title="Primary"
            />
            <div
              className="theme-preview-color"
              style={{ backgroundColor: theme.colors[isDark ? 'dark' : 'light'].secondary }}
              title="Secondary"
            />
            <div
              className="theme-preview-color"
              style={{ backgroundColor: theme.colors[isDark ? 'dark' : 'light'].accent }}
              title="Accent"
            />
          </div>
        </button>
      ))}
    </div>
  )
}
