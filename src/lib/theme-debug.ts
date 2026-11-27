/**
 * 主题调试工具
 * 用于检测和调试主题系统
 */

export function debugTheme() {
  const root = document.documentElement
  const computedStyle = getComputedStyle(root)

  console.group('🎨 Theme Debug Info')

  // 检查 dark 类
  console.log('Dark class:', root.classList.contains('dark'))

  // 检查主题类
  const themeClasses = Array.from(root.classList).filter(cls => cls.startsWith('theme-'))
  console.log('Theme classes:', themeClasses)

  // 检查关键 CSS 变量
  const keyVars = [
    'background',
    'foreground',
    'primary',
    'card',
    'border'
  ]

  console.log('CSS Variables:')
  keyVars.forEach(varName => {
    const inlineValue = root.style.getPropertyValue(`--${varName}`)
    const computedValue = computedStyle.getPropertyValue(`--${varName}`)
    console.log(`  --${varName}:`)
    console.log(`    inline: ${inlineValue || '(not set)'}`)
    console.log(`    computed: ${computedValue || '(not set)'}`)
  })

  console.groupEnd()
}

// 在开发环境下自动添加到 window 对象
if (import.meta.env.DEV) {
  (window as any).debugTheme = debugTheme
}
