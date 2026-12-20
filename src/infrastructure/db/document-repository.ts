import {
  and,
  asc,
  desc,
  eq,
  inArray,
  isNull,
  like,
  type SQL,
  sql,
} from 'drizzle-orm'
import type {
  DocumentRepository,
  ListDocumentsQuery,
} from '../../application/documents/document-repository'
import type {
  DocumentRecord,
  NewDocument,
  NewResource,
  ResourceRecord,
} from '../../domain/document'
import type { AppDatabase } from './client'
import { document, resource } from './schema'

type DocumentRow = typeof document.$inferSelect
type ResourceRow = typeof resource.$inferSelect

function mapDocument(row: DocumentRow): DocumentRecord {
  return {
    id: row.id,
    publicId: row.publicId,
    ownerId: row.ownerId,
    title: row.title,
    titleAuto: row.titleAuto,
    contentJson: row.contentJson,
    schemaVersion: row.schemaVersion,
    formatVersion: row.formatVersion,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    deletedAt: row.deletedAt,
  }
}

function mapResource(row: ResourceRow): ResourceRecord {
  return {
    id: row.id,
    publicId: row.publicId,
    ownerId: row.ownerId,
    documentId: row.documentId,
    kind: row.kind,
    mimeType: row.mimeType,
    width: row.width,
    height: row.height,
    byteSize: row.byteSize,
    storageKey: row.storageKey,
    createdAt: row.createdAt,
  }
}

/** Drizzle implementation of the document persistence port. */
export class DrizzleDocumentRepository implements DocumentRepository {
  constructor(private readonly db: AppDatabase) {}

  async create(input: NewDocument): Promise<DocumentRecord> {
    const [row] = await this.db
      .insert(document)
      .values({
        publicId: input.publicId,
        ownerId: input.ownerId,
        title: input.title,
        titleAuto: input.titleAuto,
        contentJson: input.contentJson,
        schemaVersion: input.schemaVersion,
        formatVersion: input.formatVersion,
      })
      .returning()
    if (!row) throw new Error('Failed to create document')
    return mapDocument(row)
  }

  async findOwnedByPublicId(
    ownerId: string,
    publicId: string,
  ): Promise<DocumentRecord | null> {
    const [row] = await this.db
      .select()
      .from(document)
      .where(
        and(
          eq(document.ownerId, ownerId),
          eq(document.publicId, publicId),
          isNull(document.deletedAt),
        ),
      )
      .limit(1)
    return row ? mapDocument(row) : null
  }

  async listByOwner(
    ownerId: string,
    query?: ListDocumentsQuery,
  ): Promise<DocumentRecord[]> {
    const conditions = [
      eq(document.ownerId, ownerId),
      isNull(document.deletedAt),
    ]
    const search = query?.search?.trim()
    if (search) conditions.push(like(document.title, `%${search}%`))

    let order: SQL
    switch (query?.sort) {
      case 'name_asc':
        order = asc(document.title)
        break
      case 'name_desc':
        order = desc(document.title)
        break
      case 'created_desc':
        order = desc(document.createdAt)
        break
      case 'created_asc':
        order = asc(document.createdAt)
        break
      case 'updated_asc':
        order = asc(document.updatedAt)
        break
      default:
        order = desc(document.updatedAt)
    }

    const rows = await this.db
      .select()
      .from(document)
      .where(and(...conditions))
      .orderBy(order)
    return rows.map(mapDocument)
  }

  async updateContent(
    ownerId: string,
    publicId: string,
    contentJson: string,
  ): Promise<DocumentRecord | null> {
    const [row] = await this.db
      .update(document)
      .set({ contentJson, updatedAt: sql`(CURRENT_TIMESTAMP)` })
      .where(
        and(
          eq(document.ownerId, ownerId),
          eq(document.publicId, publicId),
          isNull(document.deletedAt),
        ),
      )
      .returning()
    return row ? mapDocument(row) : null
  }

  async setTitle(
    ownerId: string,
    publicId: string,
    title: string,
    titleAuto: boolean,
  ): Promise<DocumentRecord | null> {
    const [row] = await this.db
      .update(document)
      .set({ title, titleAuto, updatedAt: sql`(CURRENT_TIMESTAMP)` })
      .where(
        and(
          eq(document.ownerId, ownerId),
          eq(document.publicId, publicId),
          isNull(document.deletedAt),
        ),
      )
      .returning()
    return row ? mapDocument(row) : null
  }

  async softDelete(ownerId: string, publicId: string): Promise<boolean> {
    const rows = await this.db
      .update(document)
      .set({
        deletedAt: sql`(CURRENT_TIMESTAMP)`,
        updatedAt: sql`(CURRENT_TIMESTAMP)`,
      })
      .where(
        and(
          eq(document.ownerId, ownerId),
          eq(document.publicId, publicId),
          isNull(document.deletedAt),
        ),
      )
      .returning({ id: document.id })
    return rows.length > 0
  }

  async softDeleteMany(ownerId: string, publicIds: string[]): Promise<number> {
    const rows = await this.db
      .update(document)
      .set({
        deletedAt: sql`(CURRENT_TIMESTAMP)`,
        updatedAt: sql`(CURRENT_TIMESTAMP)`,
      })
      .where(
        and(
          eq(document.ownerId, ownerId),
          inArray(document.publicId, publicIds),
          isNull(document.deletedAt),
        ),
      )
      .returning({ id: document.id })
    return rows.length
  }

  async duplicate(
    ownerId: string,
    publicId: string,
    newPublicId: string,
  ): Promise<DocumentRecord | null> {
    const original = await this.findOwnedByPublicId(ownerId, publicId)
    if (!original) return null
    return this.create({
      publicId: newPublicId,
      ownerId,
      title: `${original.title} (copy)`,
      titleAuto: false,
      contentJson: original.contentJson,
      schemaVersion: original.schemaVersion,
      formatVersion: original.formatVersion,
    })
  }

  async addResource(input: NewResource): Promise<ResourceRecord> {
    const [row] = await this.db
      .insert(resource)
      .values({
        publicId: input.publicId,
        ownerId: input.ownerId,
        documentId: input.documentId,
        kind: input.kind,
        mimeType: input.mimeType,
        width: input.width,
        height: input.height,
        byteSize: input.byteSize,
        storageKey: input.storageKey,
      })
      .returning()
    if (!row) throw new Error('Failed to register resource')
    return mapResource(row)
  }

  async findOwnedResource(
    ownerId: string,
    publicId: string,
  ): Promise<ResourceRecord | null> {
    const [row] = await this.db
      .select()
      .from(resource)
      .where(
        and(eq(resource.ownerId, ownerId), eq(resource.publicId, publicId)),
      )
      .limit(1)
    return row ? mapResource(row) : null
  }

  async listResourcesByDocument(
    ownerId: string,
    documentId: number,
  ): Promise<ResourceRecord[]> {
    const rows = await this.db
      .select()
      .from(resource)
      .where(
        and(eq(resource.ownerId, ownerId), eq(resource.documentId, documentId)),
      )
    return rows.map(mapResource)
  }

  async deleteOrphanResources(ownerId: string): Promise<number> {
    const rows = await this.db
      .delete(resource)
      .where(and(eq(resource.ownerId, ownerId), isNull(resource.documentId)))
      .returning({ id: resource.id })
    return rows.length
  }

  async findAvatarResource(ownerId: string): Promise<ResourceRecord | null> {
    const [row] = await this.db
      .select()
      .from(resource)
      .where(
        and(
          eq(resource.ownerId, ownerId),
          eq(resource.kind, 'avatar'),
          isNull(resource.documentId),
        ),
      )
      .limit(1)
    return row ? mapResource(row) : null
  }

  async deleteResource(ownerId: string, publicId: string): Promise<boolean> {
    const rows = await this.db
      .delete(resource)
      .where(
        and(eq(resource.ownerId, ownerId), eq(resource.publicId, publicId)),
      )
      .returning({ id: resource.id })
    return rows.length > 0
  }

  async listResourceStorageKeysByOwner(ownerId: string): Promise<string[]> {
    const rows = await this.db
      .select({ storageKey: resource.storageKey })
      .from(resource)
      .where(eq(resource.ownerId, ownerId))
    return rows.map((row) => row.storageKey)
  }
}
