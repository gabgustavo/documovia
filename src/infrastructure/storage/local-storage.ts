import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import type { StorageProvider } from '../../domain/storage'
import { isPublicId } from '../../lib/uuid'

/** Filesystem storage outside the public webroot. Keys are server-generated UUIDs. */
export class LocalStorageProvider implements StorageProvider {
  private readonly root: string

  constructor(root: string) {
    this.root = resolve(root)
  }

  private resolveKey(key: string): string {
    if (!isPublicId(key)) {
      throw new TypeError('Invalid storage key')
    }
    return join(this.root, key)
  }

  async put(key: string, data: Uint8Array): Promise<void> {
    const target = this.resolveKey(key)
    await mkdir(this.root, { recursive: true })
    await writeFile(target, data)
  }

  async get(key: string): Promise<Uint8Array | null> {
    try {
      return await readFile(this.resolveKey(key))
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return null
      throw error
    }
  }

  async delete(key: string): Promise<void> {
    try {
      await unlink(this.resolveKey(key))
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
    }
  }

  async exists(key: string): Promise<boolean> {
    return (await this.get(key)) !== null
  }
}
