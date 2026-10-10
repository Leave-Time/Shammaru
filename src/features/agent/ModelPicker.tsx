import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Field, FieldLabel, FieldDescription } from '@/components/ui/field'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export function ModelPicker({ endpoint, model, change }: { endpoint: string; model: string; change: (model: string) => void }) {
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
      void window.projectFiles!.listModels(endpoint).then(result => { if (active) { setModels(result); setMessage(result.length ? `已获取 ${result.length} 个模型` : '模型列表为空，可手动填写。') } }).catch(error => { if (active) setMessage(error instanceof Error ? error.message : '无法获取模型，可手动填写。') }).finally(() => { if (active) setBusy(false) })
    }, 500)
    return () => { active = false; clearTimeout(timer) }
  }, [endpoint, revision])
  return <Field><FieldLabel>对话模型</FieldLabel><div className="flex gap-2"><Select value={models.includes(model) ? model : null} onValueChange={value => { if (value) change(value) }}><SelectTrigger aria-label="选择模型" className="w-full"><SelectValue placeholder={model || '选择模型'}>{models.includes(model) ? model : null}</SelectValue></SelectTrigger><SelectContent><SelectGroup>{models.map(item => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectGroup></SelectContent></Select><Button variant="outline" size="sm" disabled={busy || !endpoint.trim()} onClick={() => setRevision(value => value + 1)}>{busy ? '获取中…' : '刷新'}</Button></div><Input aria-label="手动填写模型名称" value={model} onChange={event => change(event.target.value)} placeholder="也可手动填写模型名称" />{message && <FieldDescription role="status">{message}</FieldDescription>}</Field>
}
