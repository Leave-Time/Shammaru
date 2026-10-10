import { promises as fs } from 'node:fs'
import path from 'node:path'
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto'

type SystemStorage = { isEncryptionAvailable: () => boolean; encryptString: (value: string) => Buffer; decryptString: (value: Buffer) => string }

export function credentialStore(directory: string, system: SystemStorage) {
  const file = path.join(directory, 'credentials.json')
  const keyFile = path.join(directory, 'credentials.key')
  async function read() {
    let record: { apiKey: string; storage?: string; iv?: string; tag?: string }
    try { record = JSON.parse(await fs.readFile(file, 'utf8')) } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') throw new Error('请先保存模型 API Key。')
      throw new Error('凭据文件无法读取，请重新保存 API Key。')
    }
    if (record.storage === 'local') {
      const key = await fs.readFile(keyFile)
      const cipher = createDecipheriv('aes-256-gcm', key, Buffer.from(record.iv!, 'base64'))
      cipher.setAuthTag(Buffer.from(record.tag!, 'base64'))
      return Buffer.concat([cipher.update(Buffer.from(record.apiKey, 'base64')), cipher.final()]).toString('utf8')
    }
    if (!system.isEncryptionAvailable()) throw new Error('系统密钥环当前不可用，请解锁密钥环或重新保存 API Key。')
    return system.decryptString(Buffer.from(record.apiKey, 'base64'))
  }
  async function save(value: string) {
    if (!value.trim()) { await fs.rm(file, { force: true }); return false }
    await fs.mkdir(directory, { recursive: true })
    let record: object
    if (system.isEncryptionAvailable()) {
      record = { storage: 'system', apiKey: system.encryptString(value.trim()).toString('base64') }
    } else {
      let key: Buffer
      try { key = await fs.readFile(keyFile) } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
        key = randomBytes(32)
        await fs.writeFile(keyFile, key, { flag: 'wx', mode: 0o600 })
      }
      await fs.chmod(keyFile, 0o600)
      const iv = randomBytes(12)
      const cipher = createCipheriv('aes-256-gcm', key, iv)
      const encrypted = Buffer.concat([cipher.update(value.trim(), 'utf8'), cipher.final()])
      record = { storage: 'local', apiKey: encrypted.toString('base64'), iv: iv.toString('base64'), tag: cipher.getAuthTag().toString('base64') }
    }
    const temporary = path.join(directory, `credentials-${randomBytes(8).toString('hex')}.tmp`)
    try {
      await fs.writeFile(temporary, JSON.stringify(record), { flag: 'wx', mode: 0o600 })
      await fs.rename(temporary, file)
    } finally { await fs.rm(temporary, { force: true }) }
    return true
  }
  return { read, save }
}
