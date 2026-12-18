import process from 'node:process'
import { DocumentService } from '../application/documents/document-service'
import { ExportHtmlService } from '../application/export/export-html-service'
import { ExportPdfService } from '../application/export/export-pdf-service'
import { ImportHtmlService } from '../application/import/import-html-service'
import type { DocumentRepository } from '../application/documents/document-repository'
import type { StorageProvider } from '../domain/storage'
import { getDatabase } from '../infrastructure/db/client'
import { DrizzleDocumentRepository } from '../infrastructure/db/document-repository'
import { LocalStorageProvider } from '../infrastructure/storage/local-storage'

let documentService: DocumentService | undefined
let documentRepository: DocumentRepository | undefined
let storageProvider: StorageProvider | undefined

export function getDocumentRepository(): DocumentRepository {
  documentRepository ??= new DrizzleDocumentRepository(getDatabase().db)
  return documentRepository
}

/** Composition root for the document use cases (lazily wired). */
export function getDocumentService(): DocumentService {
  documentService ??= new DocumentService(getDocumentRepository())
  return documentService
}

export function getStorageProvider(): StorageProvider {
  storageProvider ??= new LocalStorageProvider(
    process.env.UPLOAD_DIR ?? './data/uploads',
  )
  return storageProvider
}

let exportHtmlService: ExportHtmlService | undefined

export function getExportHtmlService(): ExportHtmlService {
  exportHtmlService ??= new ExportHtmlService(
    getDocumentRepository(),
    getStorageProvider(),
  )
  return exportHtmlService
}

let exportPdfService: ExportPdfService | undefined

export function getExportPdfService(): ExportPdfService {
  exportPdfService ??= new ExportPdfService(getExportHtmlService())
  return exportPdfService
}

let importHtmlService: ImportHtmlService | undefined

export function getImportHtmlService(): ImportHtmlService {
  importHtmlService ??= new ImportHtmlService(
    getDocumentRepository(),
    getStorageProvider(),
  )
  return importHtmlService
}
