import type { Database } from 'better-sqlite3'
import type { DocumentSort } from '../../application/documents/document-repository'
import type { SearchIndex } from '../../application/documents/search-index'
import type { DocumentRecord } from '../../domain/document'
import { documentTextFromJson } from '../../lib/document/plain-text'

/**
 * SQLite FTS5 implementation of the search index. The `document_search` virtual
 * table stores `title` and `body` (visible text only) with `rowid` mirroring
 * `document.id`. The `unicode61 remove_diacritics 2` tokenizer makes matching
 * case-insensitive and accent-insensitive.
 */

interface SearchRow {
  id: number
  public_uuid: string
  owner_id: string
  title: string
  title_auto: number
  content_json: string
  schema_version: number
  format_version: number
  created_at: string
  updated_at: string
  deleted_at: string | null
}

function mapRow(row: SearchRow): DocumentRecord {
  return {
    id: row.id,
    publicId: row.public_uuid,
    ownerId: row.owner_id,
    title: row.title,
    titleAuto: row.title_auto === 1,
    contentJson: row.content_json,
    schemaVersion: row.schema_version,
    formatVersion: row.format_version,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    deletedAt: row.deleted_at,
  }
}

/** Builds a safe FTS5 query: each term is quoted and prefix-matched, ANDed. */
function buildFtsQuery(raw: string): string {
  return raw
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((term) => `"${term.replace(/"/g, '""')}"*`)
    .join(' AND ')
}

function orderByClause(sort: DocumentSort): string {
  switch (sort) {
    case 'name_asc':
      return 'd.title ASC'
    case 'name_desc':
      return 'd.title DESC'
    case 'created_desc':
      return 'd.created_at DESC'
    case 'created_asc':
      return 'd.created_at ASC'
    case 'updated_asc':
      return 'd.updated_at ASC'
    default:
      return 'd.updated_at DESC'
  }
}

export class SqliteFtsSearchIndex implements SearchIndex {
  constructor(private readonly sqlite: Database) {}

  async upsert(documentId: number, title: string, body: string): Promise<void> {
    this.sqlite
      .prepare(
        'INSERT OR REPLACE INTO document_search(rowid, title, body) VALUES (?, ?, ?)',
      )
      .run(documentId, title, body)
  }

  async remove(documentId: number): Promise<void> {
    this.sqlite
      .prepare('DELETE FROM document_search WHERE rowid = ?')
      .run(documentId)
  }

  async search(
    ownerId: string,
    query: string,
    sort: DocumentSort,
    limit: number,
    offset: number,
  ): Promise<DocumentRecord[]> {
    const ftsQuery = buildFtsQuery(query)
    if (!ftsQuery) return []

    const rows = this.sqlite
      .prepare(
        `SELECT
           d.id,
           d.public_uuid,
           d.owner_id,
           d.title,
           d.title_auto,
           d.content_json,
           d.schema_version,
           d.format_version,
           d.created_at,
           d.updated_at,
           d.deleted_at
         FROM document d
         JOIN document_search s ON s.rowid = d.id
         WHERE document_search MATCH ?
           AND d.owner_id = ?
           AND d.deleted_at IS NULL
         ORDER BY ${orderByClause(sort)}
         LIMIT ? OFFSET ?`,
      )
      .all(ftsQuery, ownerId, limit, offset) as SearchRow[]

    return rows.map(mapRow)
  }

  async count(ownerId: string, query: string): Promise<number> {
    const ftsQuery = buildFtsQuery(query)
    if (!ftsQuery) return 0

    const row = this.sqlite
      .prepare(
        `SELECT COUNT(*) AS total
         FROM document d
         JOIN document_search s ON s.rowid = d.id
         WHERE document_search MATCH ?
           AND d.owner_id = ?
           AND d.deleted_at IS NULL`,
      )
      .get(ftsQuery, ownerId) as { total: number }
    return row.total
  }

  async reindexAll(): Promise<void> {
    this.sqlite.exec('DELETE FROM document_search')
    const rows = this.sqlite
      .prepare(
        'SELECT id, title, content_json FROM document WHERE deleted_at IS NULL',
      )
      .all() as { id: number; title: string; content_json: string }[]

    const insert = this.sqlite.prepare(
      'INSERT INTO document_search(rowid, title, body) VALUES (?, ?, ?)',
    )
    for (const row of rows) {
      insert.run(row.id, row.title, documentTextFromJson(row.content_json))
    }
  }
}
