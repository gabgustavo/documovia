// @vitest-environment jsdom
import { Color } from '@tiptap/extension-color'
import { Highlight } from '@tiptap/extension-highlight'
import { Image } from '@tiptap/extension-image'
import StarterKit from '@tiptap/starter-kit'
import { Table } from '@tiptap/extension-table'
import { TableCell } from '@tiptap/extension-table-cell'
import { TableHeader } from '@tiptap/extension-table-header'
import { TableRow } from '@tiptap/extension-table-row'
import { TextAlign } from '@tiptap/extension-text-align'
import { TextStyle } from '@tiptap/extension-text-style'
import { Editor } from '@tiptap/core'
import { describe, expect, it } from 'vitest'
import {
  CURRENT_FORMAT_VERSION,
  CURRENT_SCHEMA_VERSION,
  parseCanonicalDocument,
  serializeCanonicalDocument,
} from '../../src/lib/document/canonical'

function createEditor() {
  return new Editor({
    extensions: [
      StarterKit,
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Image.configure({ allowBase64: true }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
    ],
  })
}

const sample = `
  <h1>Informe del proyecto</h1>
  <p>Texto con <strong>negrita</strong>, <em>cursiva</em> y <u>subrayado</u>.</p>
  <ul><li>Elemento uno</li><li>Elemento dos</li></ul>
  <table><tbody><tr><th>Columna</th><th>Valor</th></tr><tr><td>A</td><td>1</td></tr></tbody></table>
  <img src="data:image/png;base64,aGVsbG8=" alt="Diagrama de ejemplo">
`

describe('Tiptap 3 round-trip proof of concept (MIT extensions)', () => {
  it('parses HTML into JSON and serializes back without losing structure', () => {
    const editor = createEditor()
    editor.commands.setContent(sample)

    const json = editor.getJSON()
    const html = editor.getHTML()

    // Headings, marks, lists, tables and images all survive the round trip.
    expect(html).toContain('<h1>')
    expect(html).toContain('<strong>')
    expect(html).toContain('<em>')
    expect(html).toContain('<u>')
    expect(html).toContain('<ul>')
    expect(html).toContain('<table')
    expect(html).toContain('<th')
    expect(html).toContain('<img')
    expect(html).toContain('alt="Diagrama de ejemplo"')
    expect(html).toContain('data:image/png;base64')

    // The JSON document model keeps the semantic node types.
    const typeNames = collectTypeNames(json)
    expect(typeNames).toContain('heading')
    expect(typeNames).toContain('table')
    expect(typeNames).toContain('image')

    editor.destroy()
  })

  it('keeps image alt text in the JSON document model', () => {
    const editor = createEditor()
    editor.commands.setContent(
      '<img src="data:image/png;base64,aGVsbG8=" alt="Logo">',
    )
    const json = editor.getJSON()

    const image = findNode(json, 'image')
    expect(image?.attrs?.alt).toBe('Logo')
    editor.destroy()
  })

  it('bridges editor output to the persisted canonical document', () => {
    const editor = createEditor()
    editor.commands.setContent(sample)

    const canonical = serializeCanonicalDocument({
      kind: 'documovia-document',
      schemaVersion: CURRENT_SCHEMA_VERSION,
      formatVersion: CURRENT_FORMAT_VERSION,
      content: editor.getJSON().content as never,
    })

    const parsed = parseCanonicalDocument(canonical)
    expect(parsed.schemaVersion).toBe(CURRENT_SCHEMA_VERSION)
    expect(parsed.content.length).toBeGreaterThan(0)

    const typeNames = collectTypeNames({ type: 'doc', content: parsed.content })
    expect(typeNames).toContain('heading')
    expect(typeNames).toContain('table')
    expect(typeNames).toContain('image')

    editor.destroy()
  })
})

type AnyNode = {
  type?: string
  content?: AnyNode[]
  attrs?: Record<string, unknown>
}

function collectTypeNames(node: AnyNode, acc: string[] = []): string[] {
  if (node.type) acc.push(node.type)
  for (const child of node.content ?? []) collectTypeNames(child, acc)
  return acc
}

function findNode(node: AnyNode, type: string): AnyNode | null {
  if (node.type === type) return node
  for (const child of node.content ?? []) {
    const found = findNode(child, type)
    if (found) return found
  }
  return null
}
