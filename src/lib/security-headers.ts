import process from 'node:process'

/**
 * Content-Security-Policy applied in production, where Astro emits external
 * stylesheets (build.inlineStylesheets = 'never') and external module scripts.
 * Fonts are inlined as data: URIs by @fontsource, hence `font-src 'self' data:`.
 */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "manifest-src 'self'",
  "worker-src 'self'",
  'upgrade-insecure-requests',
].join('; ')

/** Headers safe to apply in every environment. */
const ALWAYS_HEADERS: Record<string, string> = {
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
}

function headersForEnvironment(): Record<string, string> {
  const headers = { ...ALWAYS_HEADERS }
  // Vite's dev server injects inline styles/scripts and uses a WebSocket for
  // HMR; the strict policy is only safe once assets are externalized at build.
  if (process.env.NODE_ENV === 'production') {
    headers['Content-Security-Policy'] = CONTENT_SECURITY_POLICY
  }
  return headers
}

/** Applies security headers to a response, preserving Set-Cookie headers. */
export function applySecurityHeaders(response: Response): Response {
  const headers = new Headers()
  response.headers.forEach((value, key) => {
    if (key.toLowerCase() !== 'set-cookie') headers.set(key, value)
  })
  for (const [name, value] of Object.entries(headersForEnvironment())) {
    headers.set(name, value)
  }
  for (const cookie of response.headers.getSetCookie()) {
    headers.append('set-cookie', cookie)
  }
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  })
}
