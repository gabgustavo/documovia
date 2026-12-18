import { describe, expect, it } from 'vitest'
import { sanitizeHtml } from '../../src/lib/sanitize'

describe('sanitizeHtml', () => {
  it('preserves safe semantic content', () => {
    const clean = sanitizeHtml(
      '<p>Hola <strong>mundo</strong></p><ul><li>uno</li></ul>',
    )
    expect(clean).toContain('<strong>mundo</strong>')
    expect(clean).toContain('<li>uno</li>')
  })

  it('removes scripts and inline event handlers', () => {
    const clean = sanitizeHtml(
      '<p>ok</p><script>alert(1)</script><img src="x" onerror="alert(1)">',
    )
    expect(clean).not.toContain('<script')
    expect(clean).not.toContain('onerror')
  })

  it('neutralizes javascript: URLs', () => {
    const clean = sanitizeHtml('<a href="javascript:alert(1)">click</a>')
    expect(clean).not.toContain('javascript:')
  })

  it('drops svg and style content', () => {
    const clean = sanitizeHtml(
      '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg><style>*{}</style>',
    )
    expect(clean).not.toContain('<svg')
    expect(clean).not.toContain('<style')
  })

  it('keeps image data URIs for the standalone export round-trip', () => {
    const clean = sanitizeHtml(
      '<img src="data:image/png;base64,aGVsbG8=" alt="logo">',
    )
    expect(clean).toContain('data:image/png;base64,aGVsbG8=')
    expect(clean).toContain('alt="logo"')
  })
})
