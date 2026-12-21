import type { CanonicalNode } from './canonical'

/** Full plain-text of a canonical document, joining text nodes with spaces. */
export function documentText(content: CanonicalNode[]): string {
  const parts: string[] = []

  const visit = (node: CanonicalNode): void => {
    if (typeof node.text === 'string' && node.text.length > 0) {
      parts.push(node.text)
    }
    for (const child of node.content ?? []) visit(child)
  }

  for (const node of content) visit(node)
  return parts.join(' ').replace(/\s+/g, ' ').trim()
}

/** Extracts a short plain-text preview from the canonical document for thumbnails. */
export function documentPreview(content: CanonicalNode[], limit = 120): string {
  const text = documentText(content)
  if (text.length <= limit) return text
  return `${text.slice(0, limit).trimEnd()}…`
}

function headingText(node: CanonicalNode): string {
  if (typeof node.text === 'string') return node.text
  return (node.content ?? []).map(headingText).join(' ')
}

/** Returns the text of the first non-empty heading, or null. */
export function findFirstHeadingText(content: CanonicalNode[]): string | null {
  for (const node of content) {
    if (node.type === 'heading') {
      const text = headingText(node).replace(/\s+/g, ' ').trim()
      if (text) return text
    }
  }
  return null
}

/**
 * Derives a title from content: first heading, otherwise the first words of
 * the body. Returns null when the document has no text at all.
 */
export function documentTitleFromContent(
  content: CanonicalNode[],
  maxWords = 10,
): string | null {
  const heading = findFirstHeadingText(content)
  if (heading) return heading

  const words = documentText(content).split(/\s+/).filter(Boolean)
  const title = words.slice(0, maxWords).join(' ')
  return title || null
}

/** Extracts a preview from a persisted canonical document, tolerating older data. */
export function previewFromDocumentJson(
  contentJson: string,
  limit = 120,
): string {
  try {
    const value = JSON.parse(contentJson) as {
      content?: CanonicalNode[]
    } | null
    return documentPreview(value?.content ?? [], limit)
  } catch {
    return ''
  }
}

/** Full plain-text of a persisted canonical document, tolerating older data. */
export function documentTextFromJson(contentJson: string): string {
  try {
    const value = JSON.parse(contentJson) as {
      content?: CanonicalNode[]
    } | null
    return documentText(value?.content ?? [])
  } catch {
    return ''
  }
}

function findImage(node: CanonicalNode): string | null {
  if (node.type === 'image' || node.type === 'signature') {
    const src = node.attrs?.src
    return typeof src === 'string' && src.trim() ? src : null
  }
  for (const child of node.content ?? []) {
    const found = findImage(child)
    if (found) return found
  }
  return null
}

/** Returns the src of the first image/signature in the document, or null. */
export function firstImageSrc(content: CanonicalNode[]): string | null {
  for (const node of content) {
    const found = findImage(node)
    if (found) return found
  }
  return null
}

/** JSON-tolerant variant of {@link firstImageSrc} for persisted documents. */
export function firstImageSrcFromJson(contentJson: string): string | null {
  try {
    const value = JSON.parse(contentJson) as {
      content?: CanonicalNode[]
    } | null
    return firstImageSrc(value?.content ?? [])
  } catch {
    return null
  }
}
