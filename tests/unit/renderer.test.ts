import { describe, expect, it } from 'vitest'
import { renderDocument } from '../../src/lib/document/renderer'
import { buildStandaloneHtml } from '../../src/lib/document/export-html'
import type { CanonicalNode } from '../../src/lib/document/canonical'

const sample: CanonicalNode[] = [
  {
    type: 'heading',
    attrs: { level: 1 },
    content: [{ type: 'text', text: 'Informe' }],
  },
  {
    type: 'paragraph',
    content: [
      { type: 'text', text: 'Hola ' },
      { type: 'text', text: 'mundo', marks: [{ type: 'bold' }] },
      { type: 'text', text: ' con <em> etiquetas' },
    ],
  },
  {
    type: 'bulletList',
    content: [
      {
        type: 'listItem',
        content: [
          { type: 'paragraph', content: [{ type: 'text', text: 'Uno' }] },
        ],
      },
    ],
  },
  {
    type: 'table',
    content: [
      {
        type: 'tableRow',
        content: [
          {
            type: 'tableHeader',
            content: [
              { type: 'paragraph', content: [{ type: 'text', text: 'A' }] },
            ],
          },
          {
            type: 'tableCell',
            content: [
              { type: 'paragraph', content: [{ type: 'text', text: '1' }] },
            ],
          },
        ],
      },
    ],
  },
  {
    type: 'image',
    attrs: {
      src: '/resources/550e8400-e29b-41d4-a716-446655440000',
      alt: 'Logo',
    },
  },
  {
    type: 'shape',
    attrs: { variant: 'circle', background: '#EFF6FF', size: 'small' },
    content: [
      { type: 'paragraph', content: [{ type: 'text', text: 'Etiqueta' }] },
    ],
  },
]

describe('document renderer', () => {
  it('renders semantic HTML and escapes text', () => {
    const html = renderDocument(sample, {
      resolveImage: () => 'data:image/png;base64,AAAA',
    })

    expect(html).toContain('<h1')
    expect(html).toContain('<strong>mundo</strong>')
    // text content is escaped to prevent HTML injection
    expect(html).toContain('&lt;em&gt;')
    expect(html).toContain('<ul>')
    expect(html).toContain('<table>')
    expect(html).toContain('<th>')
    expect(html).toContain('<img src="data:image/png;base64,AAAA" alt="Logo">')
    expect(html).toContain('data-shape')
    expect(html).toContain('data-variant="circle"')
  })

  it('wraps tables in a scrollable container', () => {
    const html = renderDocument([
      {
        type: 'table',
        content: [
          {
            type: 'tableRow',
            content: [
              {
                type: 'tableCell',
                content: [
                  {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'celda' }],
                  },
                ],
              },
            ],
          },
        ],
      },
    ])
    expect(html).toContain('<div class="table-scroll"><table>')
    expect(html).toContain('</table></div>')
  })

  it('renders colspan and rowspan on table cells', () => {
    const html = renderDocument([
      {
        type: 'table',
        content: [
          {
            type: 'tableRow',
            content: [
              {
                type: 'tableHeader',
                attrs: { colspan: 2, rowspan: 3 },
                content: [
                  { type: 'paragraph', content: [{ type: 'text', text: 'A' }] },
                ],
              },
            ],
          },
        ],
      },
    ])
    expect(html).toContain('<th colspan="2" rowspan="3">')
  })

  it('omits colspan and rowspan when they are 1', () => {
    const html = renderDocument([
      {
        type: 'table',
        content: [
          {
            type: 'tableRow',
            content: [
              {
                type: 'tableCell',
                attrs: { colspan: 1, rowspan: 1 },
                content: [
                  { type: 'paragraph', content: [{ type: 'text', text: 'x' }] },
                ],
              },
            ],
          },
        ],
      },
    ])
    expect(html).toContain('<td>')
    expect(html).not.toContain('colspan')
  })

  it('renders column widths as a colgroup', () => {
    const html = renderDocument([
      {
        type: 'table',
        content: [
          {
            type: 'tableRow',
            content: [
              {
                type: 'tableCell',
                attrs: { colwidth: [200] },
                content: [
                  { type: 'paragraph', content: [{ type: 'text', text: 'A' }] },
                ],
              },
              {
                type: 'tableCell',
                attrs: { colwidth: [100] },
                content: [
                  { type: 'paragraph', content: [{ type: 'text', text: 'B' }] },
                ],
              },
            ],
          },
        ],
      },
    ])
    expect(html).toContain(
      '<colgroup><col style="width:200px"><col style="width:100px"></colgroup>',
    )
  })

  it('renders resized image width as inline style', () => {
    const html = renderDocument([
      {
        type: 'image',
        attrs: { src: '/resources/x', alt: '', width: 320, height: 240 },
      },
    ])
    expect(html).toContain('style="width:320px"')
  })

  it('omits width style for images without an explicit size', () => {
    const html = renderDocument([
      { type: 'image', attrs: { src: '/resources/x', alt: '' } },
    ])
    expect(html).not.toContain('style="width')
  })

  it('renders centered image alignment as block margins', () => {
    const html = renderDocument([
      {
        type: 'image',
        attrs: { src: '/resources/x', alt: '', align: 'center' },
      },
    ])
    expect(html).toContain(
      'style="display:block;margin-left:auto;margin-right:auto"',
    )
  })

  it('renders right image alignment with a left auto margin', () => {
    const html = renderDocument([
      {
        type: 'image',
        attrs: { src: '/resources/x', alt: '', align: 'right' },
      },
    ])
    expect(html).toContain('style="display:block;margin-left:auto"')
  })

  it('keeps the original src when no resolver is provided', () => {
    const html = renderDocument([sample[4]!])
    expect(html).toContain(
      'src="/resources/550e8400-e29b-41d4-a716-446655440000"',
    )
  })

  it('renders font family in text style marks', () => {
    const html = renderDocument([
      {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: 'hola',
            marks: [
              { type: 'textStyle', attrs: { fontFamily: 'Arial, sans-serif' } },
            ],
          },
        ],
      },
    ])
    expect(html).toContain('font-family:Arial, sans-serif')
  })

  it('renders line height in text style marks', () => {
    const html = renderDocument([
      {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: 'x',
            marks: [{ type: 'textStyle', attrs: { lineHeight: '1.15' } }],
          },
        ],
      },
    ])
    expect(html).toContain('line-height:1.15')
  })

  it('renders font size in text style marks', () => {
    const html = renderDocument([
      {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: 'x',
            marks: [{ type: 'textStyle', attrs: { fontSize: '1.25rem' } }],
          },
        ],
      },
    ])
    expect(html).toContain('font-size:1.25rem')
  })

  it('renders combined color and font family in one span', () => {
    const html = renderDocument([
      {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: 'x',
            marks: [
              {
                type: 'textStyle',
                attrs: { color: '#ff0000', fontFamily: 'Georgia, serif' },
              },
            ],
          },
        ],
      },
    ])
    expect(html).toContain('style="color:#ff0000;font-family:Georgia, serif"')
  })
})

describe('standalone HTML export', () => {
  it('embeds styles, metadata and inert content JSON', () => {
    const html = buildStandaloneHtml({ title: 'Mi informe', content: sample })

    expect(html.startsWith('<!doctype html>')).toBe(true)
    expect(html).toContain('<meta name="generator" content="Documovia">')
    expect(html).toContain('<meta name="author" content="Luis Avila">')
    expect(html).toContain(
      '<link rel="author" href="https://github.com/gabgustavo/">',
    )
    expect(html).toContain('http-equiv="Content-Security-Policy"')
    expect(html).toContain("default-src 'none'")
    expect(html).toContain('<meta name="documovia-format-version" content="1">')
    expect(html).toContain('<title>Mi informe</title>')
    expect(html).toContain('<h1 class="document-title">Mi informe</h1>')
    expect(html).toContain('<article class="document">')
    expect(html).toContain('<style>')
    expect(html).toContain('id="documovia-content"')
    expect(html).toContain('"kind":"documovia-document"')
  })
})
