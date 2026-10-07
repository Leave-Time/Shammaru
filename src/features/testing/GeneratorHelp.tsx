import { useState } from 'react'
import { BookOpen } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import guide from '../../../docs/test-data-generation.md?raw'

export function GeneratorHelp() {
  const [open, setOpen] = useState(false)
  return <>
    <Button variant="outline" size="sm" onClick={() => setOpen(true)}><BookOpen data-icon="inline-start" />生成器参数指南</Button>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="generator-help-dialog">
        <DialogTitle>生成器参数指南</DialogTitle>
        <DialogDescription>从第一组参数开始，了解批量生成和程序读取参数的方式。</DialogDescription>
        <article className="generator-help-body"><ReactMarkdown remarkPlugins={[remarkGfm]}>{guide}</ReactMarkdown></article>
      </DialogContent>
    </Dialog>
  </>
}
