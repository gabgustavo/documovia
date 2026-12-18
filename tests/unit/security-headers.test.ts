import { describe, expect, it } from 'vitest'
import { applySecurityHeaders } from '../../src/lib/security-headers'

describe('security headers', () => {
  it('adds security and CSP headers', () => {
    const response = applySecurityHeaders(new Response('ok', { status: 200 }))
    expect(response.headers.get('x-content-type-options')).toBe('nosniff')
    expect(response.headers.get('content-security-policy')).toContain(
      "script-src 'self'",
    )
    expect(response.headers.get('content-security-policy')).toContain(
      "style-src 'self'",
    )
  })

  it('preserves set-cookie headers', () => {
    const original = new Response('ok')
    original.headers.append('set-cookie', 'a=1; HttpOnly')
    original.headers.append('set-cookie', 'b=2; Path=/')

    const response = applySecurityHeaders(original)
    expect(response.headers.getSetCookie()).toEqual([
      'a=1; HttpOnly',
      'b=2; Path=/',
    ])
  })
})
