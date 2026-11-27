import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Field, FieldLabel, FieldDescription } from '@/components/ui/field'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export function ModelPicker({ endpoint, model, change, variant = 'default' }: { endpoint: string; model: string; change: (model: string) => void; variant?: 'default' | 'list' }) {
  const [models, setModels] = useState<string[]>([])
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    const refresh = () => setRevision(value => value + 1)
    window.addEventListener('shammaru-credentials-changed', refresh)
    return () => window.removeEventListener('shammaru-credentials-changed', refresh)
  }, [])
  useEffect(() => {
    let active = true
    setModels([]); setMessage(''); setBusy(false)
    if (!endpoint.trim() || !window.projectFiles?.listModels) return
    const timer = setTimeout(() => {
      setBusy(true)
    void window.projectFiles!.listModels(endpoint).then(result => { if (active) { setModels(result); setMessage(result.length ? `已获取 ${result.length} 个模型` : '模型列表为空，请检查服务地址。') } }).catch(error => { if (active) setMessage(error instanceof Error ? error.message : '无法获取模型列表。') }).finally(() => { if (active) setBusy(false) })
    }, 500)
    return () => { active = false; clearTimeout(timer) }
  }, [endpoint, revision])
  if (variant === 'list') return <div className="model-picker-compact"><Select value={models.includes(model) ? model : undefined} onValueChange={value => { if (value) change(value) }} disabled={busy || !models.length}><SelectTrigger aria-label="选择模型" size="sm"><SelectValue placeholder={busy ? '获取模型…' : model || '选择模型'} /></SelectTrigger><SelectContent align="end"><SelectGroup>{models.map(item => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectGroup></SelectContent></Select></div>
  return <Field><FieldLabel>对话模型</FieldLabel><div className="flex gap-2"><Select value={models.includes(model) ? model : undefined} onValueChange={value => { if (value) change(value) }} disabled={busy || !models.length}><SelectTrigger aria-label="选择模型" className="w-full"><SelectValue placeholder={busy ? '获取模型…' : model || '选择模型'} /></SelectTrigger><SelectContent><SelectGroup>{models.map(item => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectGroup></SelectContent></Select><Button variant="outline" size="sm" disabled={busy || !endpoint.trim()} onClick={() => setRevision(value => value + 1)}>{busy ? '获取中…' : '刷新'}</Button></div>{message && <FieldDescription role="status">{message}</FieldDescription>}</Field>
}
