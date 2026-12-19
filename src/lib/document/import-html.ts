import { JSDOM } from 'jsdom'
import type { CanonicalMark, CanonicalNode } from './canonical'
import { sanitizeHtml } from '../sanitize'

/** Extracts the embedded canonical JSON produced by the standalone export. */
export function extractCanonicalJson(html: string): string | null {
  try {
    const { window } = new JSDOM(html)
    const element = window.document.querySelector('script#documovia-content')
    const text = element?.textContent?.trim()
    return text || null
  } catch {
    return null
  }
}

function markForTag(tag: string, element: Element): CanonicalMark[] {
  switch (tag) {
    case 'strong':
    case 'b':
      return [{ type: 'bold' }]
    case 'em':
    case 'i':
      return [{ type: 'italic' }]
    case 'u':
      return [{ type: 'underline' }]
    case 's':
    case 'strike':
    case 'del':
      return [{ type: 'strike' }]
    case 'code':
      return [{ type: 'code' }]
    case 'mark':
      return [{ type: 'highlight' }]
    case 'a': {
      const href = element.getAttribute('href') ?? ''
      return href ? [{ type: 'link', attrs: { href } }] : []
    }
    default:
      return []
  }
}

function mapInline(container: Node): CanonicalNode[] {
  const nodes: CanonicalNode[] = []

  for (const child of Array.from(container.childNodes)) {
    if (child.nodeType === 3) {
      const text = child.textContent ?? ''
      if (text.trim()) nodes.push({ type: 'text', text })
      continue
    }
    if (child.nodeType !== 1) continue
    const element = child as Element
    const tag = element.tagName.toLowerCase()

    if (tag === 'br') {
      nodes.push({ type: 'hardBreak' })
      continue
    }
    if (tag === 'img') {
      nodes.push({
        type: 'image',
        attrs: {
          src: element.getAttribute('src') ?? '',
          alt: element.getAttribute('alt') ?? '',
        },
      })
      continue
    }

    const inner = mapInline(element)
    const marks = markForTag(tag, element)
    for (const node of inner) {
      if (node.type === 'text' && marks.length > 0) {
        node.marks = [...(node.marks ?? []), ...marks]
      }
      nodes.push(node)
    }
  }

  return nodes
}

function mapBlocks(container: Element): CanonicalNode[] {
  const nodes: CanonicalNode[] = []

  for (const element of Array.from(container.children)) {
    const tag = element.tagName.toLowerCase()

    if (/^h[1-6]$/.test(tag)) {
      nodes.push({
        type: 'heading',
        attrs: { level: Number(tag[1]) },
        content: mapInline(element),
      })
      continue
    }
    if (tag === 'p') {
      nodes.push({ type: 'paragraph', content: mapInline(element) })
      continue
    }
    if (tag === 'ul' || tag === 'ol') {
      const items = Array.from(element.children)
        .filter((li) => li.tagName.toLowerCase() === 'li')
        .map((li) => ({
          type: 'listItem' as const,
          content: [{ type: 'paragraph' as const, content: mapInline(li) }],
        }))
      nodes.push({
        type: tag === 'ul' ? 'bulletList' : 'orderedList',
        content: items,
      })
      continue
    }
    if (tag === 'blockquote') {
      nodes.push({ type: 'blockquote', content: mapBlocks(element) })
      continue
    }
    if (tag === 'pre') {
      nodes.push({
        type: 'codeBlock',
        content: [{ type: 'text', text: element.textContent ?? '' }],
      })
      continue
    }
    if (tag === 'hr') {
      nodes.push({ type: 'horizontalRule' })
      continue
    }
    if (tag === 'table') {
      const rows = Array.from(element.querySelectorAll('tr')).map((tr) => ({
        type: 'tableRow' as const,
        content: Array.from(tr.children).map((cell) => {
          const isHeader = cell.tagName.toLowerCase() === 'th'
          const colspan = Number(cell.getAttribute('colspan'))
          const rowspan = Number(cell.getAttribute('rowspan'))
          const attrs: Record<string, number> = {}
          if (Number.isFinite(colspan) && colspan > 1) attrs.colspan = colspan
          if (Number.isFinite(rowspan) && rowspan > 1) attrs.rowspan = rowspan
          return {
            type: (isHeader ? 'tableHeader' : 'tableCell') as
              'tableHeader' | 'tableCell',
            attrs: Object.keys(attrs).length ? attrs : undefined,
            content: [{ type: 'paragraph' as const, content: mapInline(cell) }],
          }
        }),
      }))
      nodes.push({ type: 'table', content: rows })
      continue
    }
    if (tag === 'img') {
      nodes.push({
        type: 'image',
        attrs: {
          src: element.getAttribute('src') ?? '',
          alt: element.getAttribute('alt') ?? '',
        },
      })
      continue
    }
    if (tag === 'div') {
      const children = mapBlocks(element)
      if (children.length) nodes.push(...children)
      else nodes.push({ type: 'paragraph', content: mapInline(element) })
      continue
    }
    // Unknown tags are skipped.
  }

  return nodes
}

/** Sanitizes untrusted HTML and maps it to canonical document nodes. */
export function domToCanonicalNodes(html: string): CanonicalNode[] {
  const clean = sanitizeHtml(html)
  const { window } = new JSDOM(clean)
  return mapBlocks(window.document.body)
}
