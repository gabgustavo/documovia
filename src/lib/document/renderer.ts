import type { CanonicalMark, CanonicalNode } from './canonical'

export interface RenderOptions {
  /** Resolves an image/signature `src` (e.g. a resource URL) to a final URL. */
  resolveImage?: (src: string) => string
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function escapeAttr(value: string): string {
  return escapeHtml(value).replace(/'/g, '&#39;')
}

function textOf(node: CanonicalNode): string {
  if (typeof node.text === 'string') return node.text
  return (node.content ?? []).map(textOf).join('')
}

function renderMarks(text: string, marks: CanonicalMark[]): string {
  let out = escapeHtml(text)
  for (const mark of marks) {
    switch (mark.type) {
      case 'bold':
        out = `<strong>${out}</strong>`
        break
      case 'italic':
        out = `<em>${out}</em>`
        break
      case 'underline':
        out = `<u>${out}</u>`
        break
      case 'strike':
        out = `<s>${out}</s>`
        break
      case 'code':
        out = `<code>${out}</code>`
        break
      case 'link': {
        const href = escapeAttr(String(mark.attrs?.href ?? ''))
        out = `<a href="${href}">${out}</a>`
        break
      }
      case 'textStyle': {
        const styles: string[] = []
        const color = mark.attrs?.color
        const fontFamily = mark.attrs?.fontFamily
        const fontSize = mark.attrs?.fontSize
        const lineHeight = mark.attrs?.lineHeight
        if (color) styles.push(`color:${escapeAttr(String(color))}`)
        if (fontFamily)
          styles.push(`font-family:${escapeAttr(String(fontFamily))}`)
        if (fontSize) styles.push(`font-size:${escapeAttr(String(fontSize))}`)
        if (lineHeight)
          styles.push(`line-height:${escapeAttr(String(lineHeight))}`)
        if (styles.length)
          out = `<span style="${styles.join(';')}">${out}</span>`
        break
      }
      case 'highlight': {
        const color = mark.attrs?.color
        out = color
          ? `<mark style="background-color:${escapeAttr(String(color))}">${out}</mark>`
          : `<mark>${out}</mark>`
        break
      }
    }
  }
  return out
}

function renderChildren(node: CanonicalNode, opts: RenderOptions): string {
  return (node.content ?? []).map((child) => renderNode(child, opts)).join('')
}

function blockStyle(node: CanonicalNode): string {
  const attrs = node.attrs ?? {}
  const styles: string[] = []
  const align = attrs.textAlign
  const lineHeight = attrs.lineHeight
  if (align) styles.push(`text-align:${escapeAttr(String(align))}`)
  if (lineHeight) styles.push(`line-height:${escapeAttr(String(lineHeight))}`)
  return styles.length ? ` style="${styles.join(';')}"` : ''
}

function cellSpan(node: CanonicalNode): string {
  const colspan = Number(node.attrs?.colspan)
  const rowspan = Number(node.attrs?.rowspan)
  let attrs = ''
  if (Number.isFinite(colspan) && colspan > 1) attrs += ` colspan="${colspan}"`
  if (Number.isFinite(rowspan) && rowspan > 1) attrs += ` rowspan="${rowspan}"`
  return attrs
}

function tableColgroup(node: CanonicalNode): string {
  const firstRow = node.content?.[0]
  if (!firstRow) return ''
  const cols: string[] = []
  let hasWidth = false
  for (const cell of firstRow.content ?? []) {
    const colspan = Math.max(1, Number(cell.attrs?.colspan) || 1)
    const colwidth = cell.attrs?.colwidth
    for (let i = 0; i < colspan; i += 1) {
      const width = Array.isArray(colwidth) ? Number(colwidth[i]) : Number.NaN
      if (Number.isFinite(width) && width > 0) {
        cols.push(`<col style="width:${Math.round(width)}px">`)
        hasWidth = true
      } else {
        cols.push('<col>')
      }
    }
  }
  return hasWidth ? `<colgroup>${cols.join('')}</colgroup>` : ''
}

function renderNode(node: CanonicalNode, opts: RenderOptions): string {
  switch (node.type) {
    case 'text':
      return renderMarks(node.text ?? '', node.marks ?? [])
    case 'hardBreak':
      return '<br>'
    case 'paragraph':
      return `<p${blockStyle(node)}>${renderChildren(node, opts)}</p>`
    case 'heading': {
      const level = Math.min(6, Math.max(1, Number(node.attrs?.level) || 1))
      return `<h${level}${blockStyle(node)}>${renderChildren(node, opts)}</h${level}>`
    }
    case 'bulletList':
      return `<ul>${renderChildren(node, opts)}</ul>`
    case 'orderedList':
      return `<ol>${renderChildren(node, opts)}</ol>`
    case 'listItem':
      return `<li>${renderChildren(node, opts)}</li>`
    case 'blockquote':
      return `<blockquote>${renderChildren(node, opts)}</blockquote>`
    case 'codeBlock':
      return `<pre><code>${escapeHtml(textOf(node))}</code></pre>`
    case 'horizontalRule':
      return '<hr>'
    case 'table':
      return `<div class="table-scroll"><table>${tableColgroup(node)}${renderChildren(node, opts)}</table></div>`
    case 'tableRow':
      return `<tr>${renderChildren(node, opts)}</tr>`
    case 'tableHeader':
      return `<th${cellSpan(node)}>${renderChildren(node, opts)}</th>`
    case 'tableCell':
      return `<td${cellSpan(node)}>${renderChildren(node, opts)}</td>`
    case 'image':
    case 'signature': {
      const src = String(node.attrs?.src ?? '')
      const resolved = opts.resolveImage ? opts.resolveImage(src) : src
      const alt = escapeAttr(String(node.attrs?.alt ?? ''))
      const width = Number(node.attrs?.width)
      const align = node.attrs?.align
      const styles: string[] = []
      if (Number.isFinite(width) && width > 0)
        styles.push(`width:${Math.round(width)}px`)
      if (align === 'center')
        styles.push('display:block', 'margin-left:auto', 'margin-right:auto')
      else if (align === 'right')
        styles.push('display:block', 'margin-left:auto')
      const style = styles.length ? ` style="${styles.join(';')}"` : ''
      return `<img src="${escapeAttr(resolved)}" alt="${alt}"${style}>`
    }
    case 'shape': {
      const variant = escapeAttr(String(node.attrs?.variant ?? 'rounded'))
      const size = escapeAttr(String(node.attrs?.size ?? 'medium'))
      const align = escapeAttr(String(node.attrs?.align ?? 'center'))
      const background = escapeAttr(String(node.attrs?.background ?? '#EFF6FF'))
      return `<div data-shape data-variant="${variant}" data-size="${size}" data-align="${align}" style="background-color:${background}">${renderChildren(node, opts)}</div>`
    }
    default:
      return renderChildren(node, opts)
  }
}

/** Renders canonical document content to semantic HTML (a body fragment). */
export function renderDocument(
  content: CanonicalNode[],
  opts: RenderOptions = {},
): string {
  return content.map((node) => renderNode(node, opts)).join('')
}
