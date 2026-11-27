import { useEffect, useState } from 'react'
export type ThinkingLevel = 'low' | 'medium' | 'high'
export type ModelSettings = { provider: string; endpoint: string; model: string; thinking: ThinkingLevel; prompt: string; readProject: boolean; allowCommands: boolean }
const defaults: ModelSettings = { provider: 'OpenAI 兼容接口', endpoint: 'https://api.openai.com/v1', model: '', thinking: 'medium', prompt: '', readProject: true, allowCommands: false }
function read(): ModelSettings {
  try { return { ...defaults, ...JSON.parse(localStorage.getItem('shammaru-settings-v1') || '{}') } } catch { return defaults }
}
export function useModelSettings() {
  const [settings, setSettings] = useState(read)
  useEffect(() => {
    const refresh = () => setSettings(read())
    window.addEventListener('shammaru-settings-changed', refresh)
    window.addEventListener('storage', refresh)
    return () => { window.removeEventListener('shammaru-settings-changed', refresh); window.removeEventListener('storage', refresh) }
  }, [])
  function update(changes: Partial<ModelSettings>) {
    const next = { ...read(), ...changes }
    localStorage.setItem('shammaru-settings-v1', JSON.stringify(next))
    setSettings(next)
    window.dispatchEvent(new Event('shammaru-settings-changed'))
  }
  return [settings, update] as const
}
