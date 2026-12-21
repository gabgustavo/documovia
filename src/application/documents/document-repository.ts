import type {
  DocumentRecord,
  NewDocument,
  NewResource,
  ResourceRecord,
} from '../../domain/document'

export type DocumentSort =
  | 'updated_desc'
  | 'updated_asc'
  | 'name_asc'
  | 'name_desc'
  | 'created_desc'
  | 'created_asc'

export interface ListDocumentsQuery {
  search?: string
  sort?: DocumentSort
  limit?: number
  offset?: number
}

/** Persistence port for documents and their private resources. */
export interface DocumentRepository {
  create(input: NewDocument): Promise<DocumentRecord>
  findOwnedByPublicId(
    ownerId: string,
    publicId: string,
  ): Promise<DocumentRecord | null>
  listByOwner(
    ownerId: string,
    query?: ListDocumentsQuery,
  ): Promise<DocumentRecord[]>
  countByOwner(ownerId: string, search?: string): Promise<number>
  updateContent(
    ownerId: string,
    publicId: string,
    contentJson: string,
  ): Promise<DocumentRecord | null>
  setTitle(
    ownerId: string,
    publicId: string,
    title: string,
    titleAuto: boolean,
  ): Promise<DocumentRecord | null>
  softDelete(ownerId: string, publicId: string): Promise<boolean>
  softDeleteMany(ownerId: string, publicIds: string[]): Promise<number>
  duplicate(
    ownerId: string,
    publicId: string,
    newPublicId: string,
  ): Promise<DocumentRecord | null>
  addResource(input: NewResource): Promise<ResourceRecord>
  findOwnedResource(
    ownerId: string,
    publicId: string,
  ): Promise<ResourceRecord | null>
  listResourcesByDocument(
    ownerId: string,
    documentId: number,
  ): Promise<ResourceRecord[]>
  deleteOrphanResources(ownerId: string): Promise<number>
  findAvatarResource(ownerId: string): Promise<ResourceRecord | null>
  deleteResource(ownerId: string, publicId: string): Promise<boolean>
  listResourceStorageKeysByOwner(ownerId: string): Promise<string[]>
}
