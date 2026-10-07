import type { GeneratorConfig } from '../workspace/model'

export function buildGenerationPlan(config: GeneratorConfig): { index: number; arguments: string[] }[] {
  if (!Number.isSafeInteger(config.count) || config.count < 1 || config.count > 10000 || !Number.isSafeInteger(config.startIndex) || config.startIndex < 1) throw new Error('数量和起始编号必须为正整数。')
  const lines = config.arguments.split('\n').filter(line => line.trim())
  const templates: string[][] = lines.length ? lines.map((line, index) => {
    let parsed: unknown
    try { parsed = JSON.parse(line) } catch { throw new Error(`参数脚本第 ${index + 1} 行不是有效的 JSON 数组。`) }
    if (!Array.isArray(parsed) || !parsed.every(arg => typeof arg === 'string')) throw new Error(`参数脚本第 ${index + 1} 行必须是字符串数组。`)
    return parsed
  }) : [[]]
  if (templates.length * config.count > 10000) throw new Error('单批最多生成 10000 个测试点。')
  return Array.from({ length: templates.length * config.count }, (_, offset) => {
    const index = config.startIndex + offset
    if (!Number.isSafeInteger(index)) throw new Error('测试点编号过大。')
    const args = templates[offset % templates.length].map(arg => arg.split('{index}').join(String(index)))
    if (JSON.stringify(args).length > 4096) throw new Error('单次参数不能超过 4096 个字符。')
    return { index, arguments: args }
  })
}
