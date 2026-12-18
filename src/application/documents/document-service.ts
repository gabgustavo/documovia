import { ResourceNotFoundError } from '../../domain/errors'
import type { DocumentRecord } from '../../domain/document'
import {
  CURRENT_FORMAT_VERSION,
  CURRENT_SCHEMA_VERSION,
  emptyDocument,
  serializeCanonicalDocument,
} from '../../lib/document/canonical'
import { newPublicId, parsePublicId } from '../../lib/uuid'
import type { DocumentRepository } from './document-repository'

/** Application use cases for private documents. */
export class DocumentService {
  constructor(private readonly repository: DocumentRepository) {}

  async create(ownerId: string, title = 'Sin título'): Promise<DocumentRecord> {
    return this.repository.create({
      publicId: newPublicId(),
      ownerId,
      title,
      contentJson: serializeCanonicalDocument(emptyDocument()),
      schemaVersion: CURRENT_SCHEMA_VERSION,
      formatVersion: CURRENT_FORMAT_VERSION,
    })
  }

  async getOwned(ownerId: string, publicId: string): Promise<DocumentRecord> {
    const id = parsePublicId(publicId)
    const record = await this.repository.findOwnedByPublicId(ownerId, id)
    if (!record) throw new ResourceNotFoundError('Document not found')
    return record
  }

  async list(ownerId: string): Promise<DocumentRecord[]> {
    return this.repository.listByOwner(ownerId)
  }

  async rename(
    ownerId: string,
    publicId: string,
    title: string,
  ): Promise<DocumentRecord> {
    const id = parsePublicId(publicId)
    const record = await this.repository.rename(ownerId, id, title)
    if (!record) throw new ResourceNotFoundError('Document not found')
    return record
  }

  async saveContent(
    ownerId: string,
    publicId: string,
    contentJson: string,
  ): Promise<DocumentRecord> {
    const id = parsePublicId(publicId)
    const record = await this.repository.updateContent(ownerId, id, contentJson)
    if (!record) throw new ResourceNotFoundError('Document not found')
    return record
  }

  async duplicate(ownerId: string, publicId: string): Promise<DocumentRecord> {
    const id = parsePublicId(publicId)
    const record = await this.repository.duplicate(ownerId, id, newPublicId())
    if (!record) throw new ResourceNotFoundError('Document not found')
    return record
  }

  async remove(ownerId: string, publicId: string): Promise<void> {
    const id = parsePublicId(publicId)
    if (!(await this.repository.softDelete(ownerId, id))) {
      throw new ResourceNotFoundError('Document not found')
    }
  }
}
