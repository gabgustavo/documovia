import { mkdtempSync, mkdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import { ExportHtmlService } from '../../src/application/export/export-html-service'
import { ImportHtmlService } from '../../src/application/import/import-html-service'
import { DocumentService } from '../../src/application/documents/document-service'
import {
  createDatabase,
  type DatabaseBundle,
} from '../../src/infrastructure/db/client'
import { DrizzleDocumentRepository } from '../../src/infrastructure/db/document-repository'
import { SqliteFtsSearchIndex } from '../../src/infrastructure/db/sqlite-fts-search-index'
import { LocalStorageProvider } from '../../src/infrastructure/storage/local-storage'
import { user } from '../../src/infrastructure/auth/schema'
import { parseCanonicalDocument } from '../../src/lib/document/canonical'

const migrationsFolder = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../src/infrastructure/db/migrations',
)

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
)

describe('ImportHtmlService', () => {
  let bundle: DatabaseBundle
  let repo: DrizzleDocumentRepository
  let storage: LocalStorageProvider
  let docService: DocumentService
  let exportService: ExportHtmlService
  let importService: ImportHtmlService
  let dir: string

  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), 'documovia-import-'))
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
    docService = new DocumentService(repo)
    exportService = new ExportHtmlService(repo, storage)
    importService = new ImportHtmlService(repo, storage)
  })

  afterAll(() => {
    bundle.sqlite.close()
    rmSync(dir, { recursive: true, force: true })
  })

  it('round-trips export -> import with a new document identity', async () => {
    const doc = await docService.create('owner', 'Original')
    const dataUri = `data:image/png;base64,${PNG.toString('base64')}`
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
          { type: 'image', attrs: { src: dataUri, alt: 'Logo' } },
          { type: 'signature', attrs: { src: dataUri, alt: '' } },
        ],
      }),
    )

    const { html } = await exportService.export('owner', doc.publicId)
    const { document } = await importService.importHtml(
      'owner',
      html,
      'original.html',
    )

    expect(document.publicId).not.toBe(doc.publicId)
    expect(document.title).toBe('original')

    const content = parseCanonicalDocument(document.contentJson).content
    expect(content[0]?.type).toBe('heading')
    const image = content[1]!
    expect(image.type).toBe('image')
    expect(image.attrs?.src).toMatch(/^\/resources\//)
    expect(image.attrs?.src).not.toBe(dataUri)

    const signature = content[2]!
    expect(signature.type).toBe('signature')
    expect(signature.attrs?.src).toMatch(/^\/resources\//)
    expect(signature.attrs?.src).not.toBe(dataUri)
  })

  it('strips scripts and never imports external images', async () => {
    const html =
      '<h1>Seguro</h1><p>texto</p><script>alert(1)</script>' +
      '<img src="https://evil.example.com/x.png" alt="x">'

    const { document } = await importService.importHtml(
      'owner',
      html,
      'tercero.html',
    )
    const raw = document.contentJson

    expect(raw).not.toContain('alert')
    expect(raw).not.toContain('evil.example.com')

    const content = parseCanonicalDocument(raw).content
    expect(content[0]?.type).toBe('heading')
  })

  it('preserves colspan and rowspan when importing tables', async () => {
    const html =
      '<table><tr><th colspan="2">A</th><td rowspan="2">B</td></tr>' +
      '<tr><td>C</td><td>D</td></tr></table>'

    const { document } = await importService.importHtml(
      'owner',
      html,
      'tabla.html',
    )
    const content = parseCanonicalDocument(document.contentJson).content
    const table = content[0]!
    expect(table.type).toBe('table')

    const firstRow = table.content![0]!
    expect(firstRow.content![0]!.attrs?.colspan).toBe(2)
    expect(firstRow.content![1]!.attrs?.rowspan).toBe(2)
  })
})
