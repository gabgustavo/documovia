import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { ResourceNotFoundError } from '../../src/domain/errors'
import { DocumentService } from '../../src/application/documents/document-service'
import {
  createDatabase,
  type DatabaseBundle,
} from '../../src/infrastructure/db/client'
import { DrizzleDocumentRepository } from '../../src/infrastructure/db/document-repository'
import { SqliteFtsSearchIndex } from '../../src/infrastructure/db/sqlite-fts-search-index'
import { user } from '../../src/infrastructure/auth/schema'
import type { CanonicalNode } from '../../src/lib/document/canonical'

const migrationsFolder = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../src/infrastructure/db/migrations',
)

function contentJson(nodes: CanonicalNode[]): string {
  return JSON.stringify({
    kind: 'documovia-document',
    schemaVersion: 1,
    formatVersion: 1,
    content: nodes,
  })
}

describe('DocumentService authorization', () => {
  let bundle: DatabaseBundle
  let service: DocumentService

  beforeAll(async () => {
    const dir = mkdtempSync(join(tmpdir(), 'documovia-service-'))
    bundle = createDatabase(join(dir, 'test.db'))
    migrate(bundle.db, { migrationsFolder })
    await bundle.db.insert(user).values([
      { id: 'owner', name: 'Owner', email: 'owner@example.com' },
      { id: 'intruder', name: 'Intruder', email: 'intruder@example.com' },
    ])
    service = new DocumentService(
      new DrizzleDocumentRepository(
        bundle.db,
        new SqliteFtsSearchIndex(bundle.sqlite),
      ),
    )
  })

  afterAll(() => {
    bundle.sqlite.close()
    rmSync(dirname(bundle.sqlite.name), { recursive: true, force: true })
  })

  it('creates, lists, renames and soft-deletes a document', async () => {
    const created = await service.create('owner', 'Notas')
    expect(created.title).toBe('Notas')
    expect(
      (await service.list('owner')).some(
        (d) => d.publicId === created.publicId,
      ),
    ).toBe(true)

    const renamed = await service.rename(
      'owner',
      created.publicId,
      'Notas finales',
    )
    expect(renamed.title).toBe('Notas finales')

    await service.remove('owner', created.publicId)
    expect(
      (await service.list('owner')).some(
        (d) => d.publicId === created.publicId,
      ),
    ).toBe(false)
  })

  it('returns a 404 for a foreign or malformed document id', async () => {
    const created = await service.create('owner', 'Privado')

    await expect(
      service.getOwned('intruder', created.publicId),
    ).rejects.toBeInstanceOf(ResourceNotFoundError)
    await expect(
      service.rename('intruder', created.publicId, 'Robo'),
    ).rejects.toBeInstanceOf(ResourceNotFoundError)
    await expect(
      service.remove('intruder', created.publicId),
    ).rejects.toBeInstanceOf(ResourceNotFoundError)

    // A malformed id must not reveal anything other than 404.
    await expect(
      service.getOwned('owner', 'documents/1'),
    ).rejects.toBeInstanceOf(ResourceNotFoundError)
  })

  it('searches and sorts documents by title', async () => {
    await service.create('owner', 'zzz Charlie')
    await service.create('owner', 'zzz Alpha')
    await service.create('owner', 'zzz Bravo')

    const sorted = await service.list('owner', {
      search: 'zzz',
      sort: 'name_asc',
    })
    expect(sorted.map((d) => d.title)).toEqual([
      'zzz Alpha',
      'zzz Bravo',
      'zzz Charlie',
    ])

    const filtered = await service.list('owner', { search: 'zzz Charlie' })
    expect(filtered.map((d) => d.title)).toEqual(['zzz Charlie'])
  })

  it('duplicates into a new independent public id', async () => {
    const original = await service.create('owner', 'Original')
    const copy = await service.duplicate('owner', original.publicId)

    expect(copy.publicId).not.toBe(original.publicId)
    expect(copy.title).toContain('Original')
    expect(await service.getOwned('owner', copy.publicId)).not.toBeNull()
  })

  it('auto-generates the title from a heading and stops after manual rename', async () => {
    const created = await service.create('owner')
    expect(created.title).toBe('Documento sin título')
    expect(created.titleAuto).toBe(true)

    await service.saveContent(
      'owner',
      created.publicId,
      contentJson([
        { type: 'heading', content: [{ type: 'text', text: 'Informe Anual' }] },
        { type: 'paragraph', content: [{ type: 'text', text: 'Resumen' }] },
      ]),
    )
    let updated = await service.getOwned('owner', created.publicId)
    expect(updated.title).toBe('Informe Anual')

    // A manual title is never overwritten by autosave.
    await service.rename('owner', created.publicId, 'Mi informe manual')
    await service.saveContent(
      'owner',
      created.publicId,
      contentJson([
        { type: 'heading', content: [{ type: 'text', text: 'Otro título' }] },
      ]),
    )
    updated = await service.getOwned('owner', created.publicId)
    expect(updated.title).toBe('Mi informe manual')
    expect(updated.titleAuto).toBe(false)
  })

  it('reverts to auto-naming when the title is cleared', async () => {
    const created = await service.create('owner', 'Manual')
    expect(created.titleAuto).toBe(false)

    await service.rename('owner', created.publicId, '   ')
    let updated = await service.getOwned('owner', created.publicId)
    expect(updated.title).toBe('Documento sin título')
    expect(updated.titleAuto).toBe(true)

    await service.saveContent(
      'owner',
      created.publicId,
      contentJson([
        { type: 'heading', content: [{ type: 'text', text: 'Nuevo título' }] },
      ]),
    )
    updated = await service.getOwned('owner', created.publicId)
    expect(updated.title).toBe('Nuevo título')
  })

  it('derives the title from the first ten words without headings', async () => {
    const created = await service.create('owner')
    await service.saveContent(
      'owner',
      created.publicId,
      contentJson([
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'uno dos tres cuatro cinco seis siete ocho nueve diez once doce',
            },
          ],
        },
      ]),
    )
    const updated = await service.getOwned('owner', created.publicId)
    expect(updated.title).toBe(
      'uno dos tres cuatro cinco seis siete ocho nueve diez',
    )
  })

  it('deletes several documents at once and only those owned', async () => {
    const a = await service.create('owner', 'Batch A')
    const b = await service.create('owner', 'Batch B')
    const keep = await service.create('owner', 'Mantener')

    const removed = await service.removeMany('owner', [a.publicId, b.publicId])
    expect(removed).toBe(2)

    const remaining = await service.list('owner')
    expect(remaining.some((d) => d.publicId === keep.publicId)).toBe(true)
    expect(remaining.some((d) => d.publicId === a.publicId)).toBe(false)
    expect(remaining.some((d) => d.publicId === b.publicId)).toBe(false)
  })

  it('never deletes documents owned by another user in a batch', async () => {
    const mine = await service.create('owner', 'Mío')

    // A foreign user's batch must never delete documents they do not own.
    const removed = await service.removeMany('intruder', [mine.publicId])
    expect(removed).toBe(0)

    // The document remains intact for its owner.
    expect(await service.getOwned('owner', mine.publicId)).not.toBeNull()
  })
})
