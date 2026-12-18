import { describe, expect, it } from 'vitest'
import {
  applySecurityHeaders,
  CONTENT_SECURITY_POLICY,
} from '../../src/lib/security-headers'

describe('security headers', () => {
  it('applies baseline security headers', () => {
    const response = applySecurityHeaders(new Response('ok', { status: 200 }))
    expect(response.headers.get('x-content-type-options')).toBe('nosniff')
    expect(response.headers.get('x-frame-options')).toBe('DENY')
    expect(response.headers.get('referrer-policy')).toBe(
      'strict-origin-when-cross-origin',
    )
  })

  it('adds a strict CSP only in production', () => {
    const previous = process.env.NODE_ENV
    try {
      process.env.NODE_ENV = 'production'
      const response = applySecurityHeaders(new Response('ok'))
      const csp = response.headers.get('content-security-policy')
      expect(csp).toContain("script-src 'self'")
      expect(csp).toContain("style-src 'self'")
      expect(csp).toContain("font-src 'self' data:")
    } finally {
      process.env.NODE_ENV = previous
    }
  })

  it('omits CSP outside production', () => {
    const previous = process.env.NODE_ENV
    try {
      process.env.NODE_ENV = 'test'
      expect(
        applySecurityHeaders(new Response('ok')).headers.has(
          'content-security-policy',
        ),
      ).toBe(false)
    } finally {
      process.env.NODE_ENV = previous
    }
  })

  it('documents the off-inline font allowance', () => {
    expect(CONTENT_SECURITY_POLICY).toContain('font-src')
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
