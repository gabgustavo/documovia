/**
 * Security headers applied to every server-rendered response.
 *
 * Content-Security-Policy is handled by Astro itself (`security.csp` in
 * astro.config.mjs), which emits per-page hashes for the inline scripts and
 * styles of the Svelte islands. The headers below complement it.
 */
const ALWAYS_HEADERS: Record<string, string> = {
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
}

/** Applies security headers to a response, preserving Set-Cookie headers. */
export function applySecurityHeaders(response: Response): Response {
  const headers = new Headers()
  response.headers.forEach((value, key) => {
    if (key.toLowerCase() !== 'set-cookie') headers.set(key, value)
  })
  for (const [name, value] of Object.entries(ALWAYS_HEADERS)) {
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
