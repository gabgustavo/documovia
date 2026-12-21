import { mkdtempSync, mkdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { ExportHtmlService } from '../../src/application/export/export-html-service'
import { DocumentService } from '../../src/application/documents/document-service'
import {
  createDatabase,
  type DatabaseBundle,
} from '../../src/infrastructure/db/client'
import { DrizzleDocumentRepository } from '../../src/infrastructure/db/document-repository'
import { SqliteFtsSearchIndex } from '../../src/infrastructure/db/sqlite-fts-search-index'
import { LocalStorageProvider } from '../../src/infrastructure/storage/local-storage'
import { user } from '../../src/infrastructure/auth/schema'
import { newPublicId } from '../../src/lib/uuid'

const migrationsFolder = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../src/infrastructure/db/migrations',
)

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
)

describe('ExportHtmlService', () => {
  let bundle: DatabaseBundle
  let repo: DrizzleDocumentRepository
  let storage: LocalStorageProvider
  let service: ExportHtmlService
  let docService: DocumentService
  let dir: string

  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), 'documovia-export-'))
    bundle = createDatabase(join(dir, 'test.db'))
    migrate(bundle.db, { migrationsFolder })
    await bundle.db
      .insert(user)
      .values({ id: 'owner', name: 'Owner', email: 'owner@example.com' })
    mkdirSync(join(dir, 'uploads'))
    repo = new DrizzleDocumentRepository(
      bundle.db,
      new SqliteFtsSearchIndex(bundle.sqlite),
    )
    storage = new LocalStorageProvider(join(dir, 'uploads'))
    service = new ExportHtmlService(repo, storage)
    docService = new DocumentService(repo)
  })

  afterAll(() => {
    bundle.sqlite.close()
    rmSync(dir, { recursive: true, force: true })
  })

  it('exports a self-contained HTML with inlined images', async () => {
    const resourceId = newPublicId()
    const doc = await docService.create('owner', 'Informe')
    await docService.saveContent(
      'owner',
      doc.publicId,
      JSON.stringify({
        kind: 'documovia-document',
        schemaVersion: 1,
        formatVersion: 1,
        content: [
          {
            type: 'heading',
            attrs: { level: 1 },
            content: [{ type: 'text', text: 'Título' }],
          },
          {
            type: 'image',
            attrs: { src: `/resources/${resourceId}`, alt: 'Logo' },
          },
        ],
      }),
    )
    await storage.put(resourceId, PNG)
    await repo.addResource({
      publicId: resourceId,
      ownerId: 'owner',
      documentId: doc.id,
      kind: 'image',
      mimeType: 'image/png',
      width: 1,
      height: 1,
      byteSize: PNG.byteLength,
      storageKey: resourceId,
    })

    const result = await service.export('owner', doc.publicId)
    expect(result.filename.endsWith('.html')).toBe(true)
    expect(result.html.startsWith('<!doctype html>')).toBe(true)
    expect(result.html).toContain('<meta name="generator" content="Documovia">')
    expect(result.html).toContain('<h1')
    expect(result.html).toContain('Título')
    expect(result.html).toContain('alt="Logo"')
    expect(result.html).toContain('data:image/png;base64,')
    expect(result.html).toContain('id="documovia-content"')
    // no external resource references remain
    expect(result.html).not.toContain('/resources/')
  })

  it('does not expose another user document', async () => {
    const doc = await docService.create('owner', 'Privado')
    await expect(service.export('intruder', doc.publicId)).rejects.toThrow()
  })
})
