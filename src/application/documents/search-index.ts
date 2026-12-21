import type { DocumentRecord } from '../../domain/document'
import type { DocumentSort } from './document-repository'

/**
 * Full-text search index port. Implementations index the visible text of a
 * document (title + body) and answer owner-scoped search queries. Keeping this
 * behind a port lets the persistence layer swap SQLite FTS5 for PostgreSQL or
 * MariaDB full-text search without touching the application layer.
 */
export interface SearchIndex {
  /** Indexes (or replaces) the searchable text of a document. */
  upsert(documentId: number, title: string, body: string): Promise<void>
  /** Removes a document from the index. */
  remove(documentId: number): Promise<void>
  /** Searches documents owned by `ownerId`, sorted and paginated. */
  search(
    ownerId: string,
    query: string,
    sort: DocumentSort,
    limit: number,
    offset: number,
  ): Promise<DocumentRecord[]>
  /** Counts documents owned by `ownerId` matching `query`. */
  count(ownerId: string, query: string): Promise<number>
  /** Rebuilds the index from the persisted documents (idempotent). */
  reindexAll(): Promise<void>
}
