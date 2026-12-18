import { describe, expect, it } from 'vitest'
import {
  firstImageSrc,
  firstImageSrcFromJson,
  previewFromDocumentJson,
} from '../../src/lib/document/plain-text'
import type { CanonicalNode } from '../../src/lib/document/canonical'

describe('plain-text helpers', () => {
  it('returns null when the document has no image', () => {
    expect(
      firstImageSrc([
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'hola' }],
        },
      ]),
    ).toBeNull()
  })

  it('returns the src of the first image node', () => {
    const content: CanonicalNode[] = [
      { type: 'paragraph', content: [{ type: 'text', text: 'x' }] },
      {
        type: 'image',
        attrs: { src: '/resources/550e8400-e29b-41d4-a716-446655440000' },
      },
    ]
    expect(firstImageSrc(content)).toBe(
      '/resources/550e8400-e29b-41d4-a716-446655440000',
    )
  })

  it('finds nested (shape) images by traversing content', () => {
    const content: CanonicalNode[] = [
      {
        type: 'shape',
        content: [
          {
            type: 'image',
            attrs: { src: '/resources/nested' },
          },
        ],
      },
    ]
    expect(firstImageSrc(content)).toBe('/resources/nested')
  })

  it('returns empty preview for an image-only document', () => {
    const json = JSON.stringify({
      kind: 'documovia-document',
      content: [
        {
          type: 'image',
          attrs: { src: '/resources/550e8400-e29b-41d4-a716-446655440000' },
        },
      ],
    })
    expect(previewFromDocumentJson(json)).toBe('')
    expect(firstImageSrcFromJson(json)).toBe(
      '/resources/550e8400-e29b-41d4-a716-446655440000',
    )
  })

  it('tolerates invalid JSON in the json variants', () => {
    expect(firstImageSrcFromJson('{not json')).toBeNull()
    expect(previewFromDocumentJson('{not json')).toBe('')
  })
})
