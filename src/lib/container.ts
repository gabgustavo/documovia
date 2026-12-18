import { DocumentService } from '../application/documents/document-service'
import { getDatabase } from '../infrastructure/db/client'
import { DrizzleDocumentRepository } from '../infrastructure/db/document-repository'

let documentService: DocumentService | undefined

/** Composition root for the document use cases (lazily wired). */
export function getDocumentService(): DocumentService {
  documentService ??= new DocumentService(
    new DrizzleDocumentRepository(getDatabase().db),
  )
  return documentService
}
