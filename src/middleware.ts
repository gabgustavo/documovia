import { defineMiddleware } from 'astro:middleware'
import { getAuth } from './infrastructure/auth'
import { applySecurityHeaders } from './lib/security-headers'

export const onRequest = defineMiddleware(async (context, next) => {
  context.locals.session = null
  context.locals.user = null

  // The Better Auth handler manages its own session and must not be intercepted.
  if (context.url.pathname.startsWith('/api/auth/')) {
    return next()
  }

  try {
    const result = await getAuth().api.getSession({
      headers: context.request.headers,
    })
    if (result) {
      context.locals.session = result.session
      context.locals.user = result.user
    }
  } catch (error) {
    // Tables may not exist until the first migration runs; keep serving anonymously.
    console.warn(
      '[auth] session resolution unavailable',
      error instanceof Error ? error.message : String(error),
    )
  }

  const response = await next()
  return applySecurityHeaders(response)
})
