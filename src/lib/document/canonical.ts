import {
  MAX_DOCUMENT_DEPTH,
  MAX_DOCUMENT_NODES,
  MAX_IMPORT_BYTES,
} from '../files'

export const CURRENT_SCHEMA_VERSION = 1
export const CURRENT_FORMAT_VERSION = 1

const ALLOWED_NODE_TYPES = new Set([
  'doc',
  'paragraph',
  'heading',
  'text',
  'hardBreak',
  'bulletList',
  'orderedList',
  'listItem',
  'blockquote',
  'codeBlock',
  'horizontalRule',
  'table',
  'tableRow',
  'tableCell',
  'tableHeader',
  'image',
  'signature',
  'shape',
])

const ALLOWED_MARK_TYPES = new Set([
  'bold',
  'italic',
  'underline',
  'strike',
  'link',
  'textStyle',
  'highlight',
])

export interface CanonicalMark {
  type: string
  attrs?: Record<string, unknown>
}

export interface CanonicalNode {
  type: string
  attrs?: Record<string, unknown>
  text?: string
  marks?: CanonicalMark[]
  content?: CanonicalNode[]
}

export interface CanonicalDocument {
  kind: 'documovia-document'
  schemaVersion: number
  formatVersion: number
  content: CanonicalNode[]
}

export function emptyDocument(): CanonicalDocument {
  return {
    kind: 'documovia-document',
    schemaVersion: CURRENT_SCHEMA_VERSION,
    formatVersion: CURRENT_FORMAT_VERSION,
    content: [{ type: 'paragraph' }],
  }
}

export function serializeCanonicalDocument(
  document: CanonicalDocument,
): string {
  return JSON.stringify(document)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Parses and validates untrusted canonical JSON before it reaches persistence. */
export function parseCanonicalDocument(raw: string): CanonicalDocument {
  if (new TextEncoder().encode(raw).byteLength > MAX_IMPORT_BYTES) {
    throw new RangeError('Document payload too large')
  }

  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    throw new TypeError('Invalid document JSON')
  }

  if (!isRecord(value) || value.kind !== 'documovia-document')
    throw new TypeError('Unknown document kind')
  if (value.schemaVersion !== CURRENT_SCHEMA_VERSION)
    throw new TypeError('Unsupported schema version')
  if (!Array.isArray(value.content))
    throw new TypeError('Missing document content')

  let nodes = 0
  const visit = (node: unknown, depth: number): void => {
    if (depth > MAX_DOCUMENT_DEPTH)
      throw new RangeError('Document nesting too deep')
    nodes += 1
    if (nodes > MAX_DOCUMENT_NODES)
      throw new RangeError('Document has too many nodes')
    if (
      !isRecord(node) ||
      typeof node.type !== 'string' ||
      !ALLOWED_NODE_TYPES.has(node.type)
    ) {
      throw new TypeError('Unsupported document node')
    }
    if (node.text !== undefined && typeof node.text !== 'string')
      throw new TypeError('Invalid text node')
    if (node.attrs !== undefined && !isRecord(node.attrs))
      throw new TypeError('Invalid node attributes')
    if (node.marks !== undefined) {
      if (!Array.isArray(node.marks)) throw new TypeError('Invalid marks')
      for (const mark of node.marks) {
        if (
          !isRecord(mark) ||
          typeof mark.type !== 'string' ||
          !ALLOWED_MARK_TYPES.has(mark.type)
        ) {
          throw new TypeError('Unsupported mark')
        }
      }
    }
    if (node.content !== undefined) {
      if (!Array.isArray(node.content))
        throw new TypeError('Invalid node content')
      for (const child of node.content) visit(child, depth + 1)
    }
  }

  for (const node of value.content) visit(node, 1)
  return {
    kind: 'documovia-document',
    schemaVersion: CURRENT_SCHEMA_VERSION,
    formatVersion: CURRENT_FORMAT_VERSION,
    content: value.content as CanonicalNode[],
  }
}
