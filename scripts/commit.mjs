import { createInterface } from 'node:readline/promises'
import { stdin, stdout } from 'node:process'
import { spawnSync } from 'node:child_process'

const git = (...args) => spawnSync('git', args, { encoding: 'utf8' })
const staged = git('diff', '--cached', '--name-only')
if (staged.status !== 0 || !staged.stdout.trim()) {
  console.error('没有暂存文件。请先检查变更并 git add 指定文件。')
  process.exit(1)
}
const rl = createInterface({ input: stdin, output: stdout })
try {
  console.log(staged.stdout)
  const type = await rl.question('类型 (feat/fix/docs/refactor/test/chore/style/perf/build/ci): ')
  if (!/^(feat|fix|docs|refactor|test|chore|style|perf|build|ci)$/.test(type)) throw new Error('无效类型')
  const scope = await rl.question('范围 (可留空): ')
  if (scope && !/^[a-z0-9-]+$/.test(scope)) throw new Error('范围使用小写英文、数字或连字符')
  const summary = await rl.question('简短说明: ')
  if (!summary.trim()) throw new Error('说明不能为空')
  const body = await rl.question('变更与验证说明 (可留空): ')
  const breaking = await rl.question('不兼容变更说明 (可留空): ')
  const issue = await rl.question('关联 issue (可留空): ')
  const message = `${type}${scope ? `(${scope})` : ''}${breaking ? '!' : ''}: ${summary.trim()}${body ? `\n\n${body}` : ''}${breaking ? `\n\nBREAKING CHANGE: ${breaking}` : ''}${issue ? `\n\nRefs: ${issue}` : ''}`
  console.log(`\n提交预览:\n${message}\n`)
  if ((await rl.question('确认提交? (y/N): ')).toLowerCase() === 'y') {
    const result = git('commit', '-m', message)
    stdout.write(result.stdout)
    if (result.status !== 0) throw new Error(result.stderr)
  } else console.log('已取消，暂存内容保留。')
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally {
  rl.close()
}
