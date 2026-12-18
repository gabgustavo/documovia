import { describe, expect, it } from 'vitest'
import { applySecurityHeaders } from '../../src/lib/security-headers'

describe('security headers', () => {
  it('applies baseline security headers', () => {
    const response = applySecurityHeaders(new Response('ok', { status: 200 }))
    expect(response.headers.get('x-content-type-options')).toBe('nosniff')
    expect(response.headers.get('x-frame-options')).toBe('DENY')
    expect(response.headers.get('referrer-policy')).toBe(
      'strict-origin-when-cross-origin',
    )
    expect(response.headers.get('permissions-policy')).toBe(
      'camera=(), microphone=(), geolocation=()',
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
