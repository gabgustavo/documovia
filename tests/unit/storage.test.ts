import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { LocalStorageProvider } from '../../src/infrastructure/storage/local-storage'

describe('local storage provider', () => {
  let root: string
  let storage: LocalStorageProvider

  beforeAll(async () => {
    root = await mkdtemp(join(tmpdir(), 'documovia-storage-'))
    storage = new LocalStorageProvider(root)
  })

  afterAll(async () => {
    await rm(root, { recursive: true, force: true })
  })

  it('stores, reads and deletes private blobs by UUID key', async () => {
    const key = '550e8400-e29b-41d4-a716-446655440000'
    await storage.put(key, new Uint8Array([1, 2, 3]))
    expect(await storage.exists(key)).toBe(true)
    expect(Array.from((await storage.get(key)) ?? [])).toEqual([1, 2, 3])
    await storage.delete(key)
    expect(await storage.get(key)).toBeNull()
  })

  it('rejects keys that could escape the storage root', async () => {
    await expect(storage.put('../secret', new Uint8Array())).rejects.toThrow(
      TypeError,
    )
  })
})
