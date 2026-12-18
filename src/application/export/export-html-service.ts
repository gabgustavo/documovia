import type { DocumentRepository } from '../documents/document-repository'
import type { StorageProvider } from '../../domain/storage'
import { ResourceNotFoundError } from '../../domain/errors'
import {
  parseCanonicalDocument,
  type CanonicalNode,
} from '../../lib/document/canonical'
import { buildStandaloneHtml } from '../../lib/document/export-html'

export interface ExportHtmlResult {
  filename: string
  html: string
}

function bytesToBase64(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString('base64')
}

function safeFilename(title: string): string {
  const cleaned = title
    .trim()
    .replace(/[^a-zA-Z0-9áéíóúñÁÉÍÓÚÑ _-]/g, '')
    .replace(/\s+/g, '_')
  return cleaned.slice(0, 80) || 'documento'
}

/** Deep-resolves image/signature `src` references, keeping the result self-contained. */
function resolveContentImages(
  content: CanonicalNode[],
  resolveImage: (src: string) => string,
): CanonicalNode[] {
  return content.map((node) => {
    if (node.type === 'image' || node.type === 'signature') {
      return {
        ...node,
        attrs: {
          ...node.attrs,
          src: resolveImage(String(node.attrs?.src ?? '')),
        },
      }
    }
    if (node.content) {
      return {
        ...node,
        content: resolveContentImages(node.content, resolveImage),
      }
    }
    return node
  })
}

/** Builds the standalone HTML export for a private document. */
export class ExportHtmlService {
  constructor(
    private readonly repository: DocumentRepository,
    private readonly storage: StorageProvider,
  ) {}

  async export(ownerId: string, publicId: string): Promise<ExportHtmlResult> {
    const document = await this.repository.findOwnedByPublicId(
      ownerId,
      publicId,
    )
    if (!document) throw new ResourceNotFoundError('Document not found')

    const content = parseCanonicalDocument(document.contentJson).content

    // Inline every image/signature resource as a data URI. The canonical JSON
    // references resources by /resources/<uuid>; the resolver maps them back.
    const resources = await this.repository.listResourcesByDocument(
      ownerId,
      document.id,
    )
    const dataUris = new Map<string, string>()
    for (const resource of resources) {
      const bytes = await this.storage.get(resource.storageKey)
      if (bytes) {
        dataUris.set(
          resource.publicId,
          `data:${resource.mimeType};base64,${bytesToBase64(bytes)}`,
        )
      }
    }

    const resolveImage = (src: string): string => {
      const match = /\/resources\/([0-9a-fA-F-]{36})/.exec(src)
      const uuid = match?.[1]
      return uuid ? (dataUris.get(uuid) ?? src) : src
    }

    // Resolve references in both the rendered HTML and the embedded content JSON.
    const resolvedContent = resolveContentImages(content, resolveImage)

    const html = buildStandaloneHtml({
      title: document.title,
      content: resolvedContent,
    })

    return { filename: `${safeFilename(document.title)}.html`, html }
  }
}
