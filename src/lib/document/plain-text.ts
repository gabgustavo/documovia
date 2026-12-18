import type { CanonicalNode } from './canonical'

/** Extracts a short plain-text preview from the canonical document for thumbnails. */
export function documentPreview(content: CanonicalNode[], limit = 120): string {
  const words: string[] = []

  const visit = (node: CanonicalNode): void => {
    if (typeof node.text === 'string' && node.text.length > 0) {
      words.push(node.text)
    }
    for (const child of node.content ?? []) visit(child)
  }

  for (const node of content) visit(node)

  const text = words.join(' ').replace(/\s+/g, ' ').trim()
  if (text.length <= limit) return text
  return `${text.slice(0, limit).trimEnd()}…`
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
