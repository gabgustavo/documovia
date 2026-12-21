import { ResourceNotFoundError } from '../../domain/errors'
import type { DocumentRecord } from '../../domain/document'
import {
  CURRENT_FORMAT_VERSION,
  CURRENT_SCHEMA_VERSION,
  emptyDocument,
  serializeCanonicalDocument,
  type CanonicalNode,
} from '../../lib/document/canonical'
import { documentTitleFromContent } from '../../lib/document/plain-text'
import { isPublicId, newPublicId } from '../../lib/uuid'
import type {
  DocumentRepository,
  ListDocumentsQuery,
} from './document-repository'

const UNTITLED = 'Documento sin título'

/** Application use cases for private documents. */
export class DocumentService {
  constructor(private readonly repository: DocumentRepository) {}

  /** Validates a public id, hiding non-existent or malformed references as 404. */
  private resolveId(publicId: string): string {
    if (!isPublicId(publicId))
      throw new ResourceNotFoundError('Document not found')
    return publicId
  }

  async create(ownerId: string, title?: string): Promise<DocumentRecord> {
    const trimmed = title?.trim()
    return this.repository.create({
      publicId: newPublicId(),
      ownerId,
      title: trimmed || UNTITLED,
      titleAuto: !trimmed,
      contentJson: serializeCanonicalDocument(emptyDocument()),
      schemaVersion: CURRENT_SCHEMA_VERSION,
      formatVersion: CURRENT_FORMAT_VERSION,
    })
  }

  async getOwned(ownerId: string, publicId: string): Promise<DocumentRecord> {
    const id = this.resolveId(publicId)
    const record = await this.repository.findOwnedByPublicId(ownerId, id)
    if (!record) throw new ResourceNotFoundError('Document not found')
    return record
  }

  async list(
    ownerId: string,
    query?: ListDocumentsQuery,
  ): Promise<DocumentRecord[]> {
    return this.repository.listByOwner(ownerId, query)
  }

  async count(ownerId: string, search?: string): Promise<number> {
    return this.repository.countByOwner(ownerId, search)
  }

  async rename(
    ownerId: string,
    publicId: string,
    title: string,
  ): Promise<DocumentRecord> {
    const id = this.resolveId(publicId)
    const trimmed = title.trim()
    // Empty title means "no title": revert to auto-generated naming. A real
    // title is always user-owned and is never auto-overwritten.
    const record = await this.repository.setTitle(
      ownerId,
      id,
      trimmed || UNTITLED,
      !trimmed,
    )
    if (!record) throw new ResourceNotFoundError('Document not found')
    return record
  }

  async setTitle(
    ownerId: string,
    publicId: string,
    title: string,
  ): Promise<DocumentRecord> {
    return this.rename(ownerId, publicId, title)
  }

  async saveContent(
    ownerId: string,
    publicId: string,
    contentJson: string,
  ): Promise<DocumentRecord> {
    const id = this.resolveId(publicId)
    const existing = await this.repository.findOwnedByPublicId(ownerId, id)
    if (!existing) throw new ResourceNotFoundError('Document not found')

    const record = await this.repository.updateContent(ownerId, id, contentJson)
    if (!record) throw new ResourceNotFoundError('Document not found')

    // Auto-de títulos: derivar el nombre del contenido solo mientras no
    // exista un nombre elegido manualmente por el usuario.
    if (existing.titleAuto) {
      const derived = this.deriveTitle(contentJson)
      if (derived && derived !== record.title) {
        const renamed = await this.repository.setTitle(
          ownerId,
          id,
          derived,
          true,
        )
        if (renamed) return renamed
      }
    }
    return record
  }

  private deriveTitle(contentJson: string): string | null {
    try {
      const value = JSON.parse(contentJson) as {
        content?: CanonicalNode[]
      } | null
      return documentTitleFromContent(value?.content ?? [])
    } catch {
      return null
    }
  }

  async duplicate(ownerId: string, publicId: string): Promise<DocumentRecord> {
    const id = this.resolveId(publicId)
    const record = await this.repository.duplicate(ownerId, id, newPublicId())
    if (!record) throw new ResourceNotFoundError('Document not found')
    return record
  }

  async remove(ownerId: string, publicId: string): Promise<void> {
    const id = this.resolveId(publicId)
    if (!(await this.repository.softDelete(ownerId, id))) {
      throw new ResourceNotFoundError('Document not found')
    }
  }

  async removeMany(ownerId: string, publicIds: string[]): Promise<number> {
    const ids = [...new Set(publicIds)].map((id) => this.resolveId(id))
    return this.repository.softDeleteMany(ownerId, ids)
  }
}
