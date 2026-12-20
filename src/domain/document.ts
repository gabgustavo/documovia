export interface DocumentRecord {
  id: number
  publicId: string
  ownerId: string
  title: string
  titleAuto: boolean
  contentJson: string
  schemaVersion: number
  formatVersion: number
  createdAt: string
  updatedAt: string
  deletedAt: string | null
}

export interface NewDocument {
  publicId: string
  ownerId: string
  title: string
  titleAuto: boolean
  contentJson: string
  schemaVersion: number
  formatVersion: number
}

export type ResourceKind = 'image' | 'signature' | 'thumbnail' | 'avatar'

export interface ResourceRecord {
  id: number
  publicId: string
  ownerId: string
  documentId: number | null
  kind: ResourceKind
  mimeType: string
  width: number | null
  height: number | null
  byteSize: number
  storageKey: string
  createdAt: string
}

export interface NewResource {
  publicId: string
  ownerId: string
  documentId: number | null
  kind: ResourceKind
  mimeType: string
  width: number | null
  height: number | null
  byteSize: number
  storageKey: string
}
