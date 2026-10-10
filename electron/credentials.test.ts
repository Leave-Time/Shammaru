import { test } from 'node:test'
import assert from 'node:assert/strict'
import { promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { credentialStore } from './credentials'

test('local storage encrypts, survives restart, rejects tampering and deletes credentials', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'shammaru-credentials-'))
  const system = { isEncryptionAvailable: () => false, encryptString: () => Buffer.alloc(0), decryptString: () => '' }
  try {
    const store = credentialStore(directory, system)
    assert.equal(await store.save(' private-test-key '), true)
    const raw = await fs.readFile(path.join(directory, 'credentials.json'), 'utf8')
    assert.equal(raw.includes('private-test-key'), false)
    assert.equal(await credentialStore(directory, system).read(), 'private-test-key')
    if (process.platform !== 'win32') assert.equal((await fs.stat(path.join(directory, 'credentials.key'))).mode & 0o777, 0o600)
    const record = JSON.parse(raw)
    record.tag = Buffer.alloc(16).toString('base64')
    await fs.writeFile(path.join(directory, 'credentials.json'), JSON.stringify(record))
    await assert.rejects(store.read())
    assert.equal(await store.save(''), false)
    await assert.rejects(store.read(), /请先保存/)
  } finally { await fs.rm(directory, { recursive: true, force: true }) }
})
