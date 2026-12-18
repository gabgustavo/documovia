import type { DocumentRepository } from '../documents/document-repository'
import type { StorageProvider } from '../../domain/storage'
import {
  CURRENT_FORMAT_VERSION,
  CURRENT_SCHEMA_VERSION,
  parseCanonicalDocument,
  type CanonicalNode,
} from '../../lib/document/canonical'
import {
  domToCanonicalNodes,
  extractCanonicalJson,
} from '../../lib/document/import-html'
import { documentTitleFromContent } from '../../lib/document/plain-text'
import { MAX_IMPORT_BYTES } from '../../lib/files'
import { newPublicId } from '../../lib/uuid'
import type { DocumentRecord } from '../../domain/document'

const DATA_URI = /^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/

export interface ImportHtmlResult {
  document: DocumentRecord
}

interface PendingResource {
  publicId: string
  kind: 'image' | 'signature'
  mimeType: string
  bytes: Uint8Array
}

function parseDataUri(
  src: string,
): { mimeType: string; bytes: Uint8Array } | null {
  const match = DATA_URI.exec(src)
  if (!match) return null
  return {
    mimeType: match[1]!,
    bytes: Uint8Array.from(Buffer.from(match[2]!, 'base64')),
  }
}

function deriveTitle(
  filename: string | undefined,
  content: CanonicalNode[],
): string {
  const base = (filename ?? '').replace(/\.html?$/i, '').trim()
  if (base && !/documento(sin título)?/i.test(base)) return base.slice(0, 200)
  return documentTitleFromContent(content) ?? 'Documento importado'
}

/** Imports an (untrusted) HTML file into a new private document. */
export class ImportHtmlService {
  constructor(
    private readonly repository: DocumentRepository,
    private readonly storage: StorageProvider,
  ) {}

  async importHtml(
    ownerId: string,
    html: string,
    filename?: string,
  ): Promise<ImportHtmlResult> {
    if (html.length > MAX_IMPORT_BYTES) {
      throw new RangeError('Import exceeds the maximum allowed size')
    }

    // Prefer the embedded canonical JSON (round-trip); otherwise map the DOM.
    let content: CanonicalNode[]
    const rawJson = extractCanonicalJson(html)
    if (rawJson) {
      try {
        content = parseCanonicalDocument(rawJson).content
      } catch {
        content = domToCanonicalNodes(html)
      }
    } else {
      content = domToCanonicalNodes(html)
    }

    // Store any embedded image/signature as a private resource.
    const pending: PendingResource[] = []
    content = await this.storeImages(ownerId, content, pending)

    const document = await this.repository.create({
      publicId: newPublicId(),
      ownerId,
      title: deriveTitle(filename, content),
      titleAuto: false,
      contentJson: JSON.stringify({
        kind: 'documovia-document',
        schemaVersion: CURRENT_SCHEMA_VERSION,
        formatVersion: CURRENT_FORMAT_VERSION,
        content,
      }),
      schemaVersion: CURRENT_SCHEMA_VERSION,
      formatVersion: CURRENT_FORMAT_VERSION,
    })

    for (const resource of pending) {
      await this.repository.addResource({
        publicId: resource.publicId,
        ownerId,
        documentId: document.id,
        kind: resource.kind,
        mimeType: resource.mimeType,
        width: null,
        height: null,
        byteSize: resource.bytes.byteLength,
        storageKey: resource.publicId,
      })
    }

    return { document }
  }

  private async storeImages(
    ownerId: string,
    content: CanonicalNode[],
    pending: PendingResource[],
  ): Promise<CanonicalNode[]> {
    return Promise.all(
      content.map(async (node) => {
        if (node.type === 'image' || node.type === 'signature') {
          const src = String(node.attrs?.src ?? '')
          const data = parseDataUri(src)
          if (data) {
            const resourceId = newPublicId()
            await this.storage.put(resourceId, data.bytes)
            pending.push({
              publicId: resourceId,
              kind: node.type,
              mimeType: data.mimeType,
              bytes: data.bytes,
            })
            return {
              ...node,
              attrs: { ...node.attrs, src: `/resources/${resourceId}` },
            }
          }
          // Non-embedded (external/http) sources are never imported.
          return { ...node, attrs: { ...node.attrs, src: '' } }
        }
        if (node.content) {
          return {
            ...node,
            content: await this.storeImages(ownerId, node.content, pending),
          }
        }
        return node
      }),
    )
  }
}
