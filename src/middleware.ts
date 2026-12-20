import { defineMiddleware } from 'astro:middleware'
import { getAuth } from './infrastructure/auth'
import {
  isSecurePassword,
  PASSWORD_POLICY_MESSAGE,
} from './infrastructure/auth/password'
import { applySecurityHeaders } from './lib/security-headers'

/** Password field used to set a new password on each password-setting route. */
const PASSWORD_FIELD_BY_PATH: Readonly<Record<string, string>> = {
  '/api/auth/sign-up/email': 'password',
  '/api/auth/reset-password': 'newPassword',
  '/api/auth/change-password': 'newPassword',
}

export const onRequest = defineMiddleware(async (context, next) => {
  context.locals.session = null
  context.locals.user = null

  // Enforce the password policy before Better Auth processes password-setting
  // operations. The body is read from a clone so the downstream handler still
  // receives the original, unconsumed request stream.
  if (context.request.method === 'POST') {
    const field = PASSWORD_FIELD_BY_PATH[context.url.pathname]
    if (field) {
      try {
        const body = (await context.request.clone().json()) as Record<
          string,
          unknown
        >
        const password = body[field]
        if (
          typeof password === 'string' &&
          password.length > 0 &&
          !isSecurePassword(password)
        ) {
          return new Response(
            JSON.stringify({
              code: 'PASSWORD_TOO_WEAK',
              message: PASSWORD_POLICY_MESSAGE,
            }),
            {
              status: 400,
              headers: { 'Content-Type': 'application/json' },
            },
          )
        }
      } catch {
        // Non-JSON body: defer to Better Auth's own validation.
      }
    }
  }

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
