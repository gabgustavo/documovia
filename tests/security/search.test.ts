import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { DrizzleDocumentRepository } from '../../src/infrastructure/db/document-repository'
import { SqliteFtsSearchIndex } from '../../src/infrastructure/db/sqlite-fts-search-index'
import {
  createDatabase,
  type DatabaseBundle,
} from '../../src/infrastructure/db/client'
import { user } from '../../src/infrastructure/auth/schema'
import { newPublicId } from '../../src/lib/uuid'

const migrationsFolder = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../src/infrastructure/db/migrations',
)

function contentJson(text: string): string {
  return JSON.stringify({
    kind: 'documovia-document',
    schemaVersion: 1,
    formatVersion: 1,
    content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
  })
}

describe('full-text search (FTS5)', () => {
  let bundle: DatabaseBundle
  let repository: DrizzleDocumentRepository

  beforeAll(async () => {
    const dir = mkdtempSync(join(tmpdir(), 'documovia-search-'))
    bundle = createDatabase(join(dir, 'test.db'))
    migrate(bundle.db, { migrationsFolder })
    await bundle.db.insert(user).values([
      { id: 'owner', name: 'Owner', email: 'owner@example.com' },
      { id: 'other', name: 'Other', email: 'other@example.com' },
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

  async function create(
    ownerId: string,
    title: string,
    text: string,
  ): Promise<string> {
    const publicId = newPublicId()
    await repository.create({
      publicId,
      ownerId,
      title,
      titleAuto: false,
      contentJson: contentJson(text),
      schemaVersion: 1,
      formatVersion: 1,
    })
    return publicId
  }

  it('searches by title and by full content, case-insensitively', async () => {
    await create('owner', 'Informe Anual', 'El café de la mañana')
    await create('owner', 'Notas', 'Reunión con el equipo de desarrollo')

    const byTitle = await repository.listByOwner('owner', {
      search: 'informe',
    })
    expect(byTitle.map((d) => d.title)).toEqual(['Informe Anual'])

    const byContent = await repository.listByOwner('owner', {
      search: 'desarrollo',
    })
    expect(byContent.map((d) => d.title)).toEqual(['Notas'])
  })

  it('matches without distinguishing accents', async () => {
    await create('owner', 'Café', 'una taza de café')

    const noAccent = await repository.listByOwner('owner', { search: 'cafe' })
    expect(noAccent.map((d) => d.title)).toContain('Café')

    const upperAccent = await repository.listByOwner('owner', {
      search: 'CAFÉ',
    })
    expect(upperAccent.map((d) => d.title)).toContain('Café')
  })

  it('never leaks another user documents through search', async () => {
    await create('owner', 'Privado', 'contenido secreto')
    await create('other', 'Propio', 'contenido secreto')

    const results = await repository.listByOwner('other', {
      search: 'secreto',
    })
    expect(results.map((d) => d.title)).toEqual(['Propio'])
  })

  it('keeps the index in sync on edit and delete', async () => {
    const publicId = await create('owner', 'Antes', 'texto original')

    // Edit: the old text must no longer match, the new one must.
    await repository.updateContent(
      'owner',
      publicId,
      contentJson('texto actualizado'),
    )
    expect(
      (await repository.listByOwner('owner', { search: 'original' })).length,
    ).toBe(0)
    expect(
      (await repository.listByOwner('owner', { search: 'actualizado' })).length,
    ).toBe(1)

    // Delete: the document must disappear from search results.
    await repository.softDelete('owner', publicId)
    expect(
      (await repository.listByOwner('owner', { search: 'actualizado' })).length,
    ).toBe(0)
  })

  it('paginates results with limit and offset', async () => {
    for (let i = 1; i <= 5; i += 1) {
      await create('owner', `Doc ${i}`, `contenido paginado ${i}`)
    }

    const firstPage = await repository.listByOwner('owner', {
      search: 'paginado',
      sort: 'name_asc',
      limit: 2,
      offset: 0,
    })
    expect(firstPage.map((d) => d.title)).toEqual(['Doc 1', 'Doc 2'])

    const secondPage = await repository.listByOwner('owner', {
      search: 'paginado',
      sort: 'name_asc',
      limit: 2,
      offset: 2,
    })
    expect(secondPage.map((d) => d.title)).toEqual(['Doc 3', 'Doc 4'])

    expect(await repository.countByOwner('owner', 'paginado')).toBe(5)
  })
})
