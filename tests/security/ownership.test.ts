import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { DrizzleDocumentRepository } from '../../src/infrastructure/db/document-repository'
import { SqliteFtsSearchIndex } from '../../src/infrastructure/db/sqlite-fts-search-index'
import { createDatabase } from '../../src/infrastructure/db/client'
import type { DatabaseBundle } from '../../src/infrastructure/db/client'
import { user } from '../../src/infrastructure/auth/schema'
import { newPublicId } from '../../src/lib/uuid'

const migrationsFolder = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../src/infrastructure/db/migrations',
)

describe('document ownership authorization', () => {
  let bundle: DatabaseBundle
  let repository: DrizzleDocumentRepository

  beforeAll(async () => {
    const dir = mkdtempSync(join(tmpdir(), 'documovia-ownership-'))
    bundle = createDatabase(join(dir, 'test.db'))
    migrate(bundle.db, { migrationsFolder })
    await bundle.db.insert(user).values([
      { id: 'user-a', name: 'User A', email: 'a@example.com' },
      { id: 'user-b', name: 'User B', email: 'b@example.com' },
    ])
    repository = new DrizzleDocumentRepository(
      bundle.db,
      new SqliteFtsSearchIndex(bundle.sqlite),
    )
  })

  afterAll(() => {
    bundle.sqlite.close()
    rmSync(dirname(bundle.sqlite.name), { recursive: true, force: true })
  })

  it('returns a document only to its owner', async () => {
    const publicId = newPublicId()
    const created = await repository.create({
      publicId,
      ownerId: 'user-a',
      title: 'Private note',
      titleAuto: false,
      contentJson: '{}',
      schemaVersion: 1,
      formatVersion: 1,
    })

    expect(created.publicId).toBe(publicId)
    expect(
      await repository.findOwnedByPublicId('user-a', publicId),
    ).not.toBeNull()
    // A valid UUID belonging to another user must never authorize access.
    expect(await repository.findOwnedByPublicId('user-b', publicId)).toBeNull()
  })

  it('never exposes a document under another owner id', async () => {
    const publicId = newPublicId()
    await repository.create({
      publicId,
      ownerId: 'user-a',
      title: 'Second',
      titleAuto: false,
      contentJson: '{}',
      schemaVersion: 1,
      formatVersion: 1,
    })
    expect(await repository.findOwnedByPublicId('user-b', publicId)).toBeNull()
    expect((await repository.listByOwner('user-b')).length).toBe(0)
  })
})
