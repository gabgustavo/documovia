import process from 'node:process'
import { betterAuth, type Auth, type BetterAuthOptions } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { getDatabase } from '../db/client'
import {
  assertAuthSecretConfigured,
  authEnvironment,
  smtpConfigured,
} from './config'
import {
  hashPassword,
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  verifyPassword,
} from './password'
import { authTables } from './schema'
import { sendAuthEmail } from './smtp'
import { getDocumentRepository, getStorageProvider } from '../../lib/container'

const DEV_SECRET = 'documovia-dev-secret-not-for-production'

let cached: Auth | undefined

function currentSecret(): string {
  if (authEnvironment.secret.length > 0) return authEnvironment.secret
  if (process.env.NODE_ENV !== 'production') return DEV_SECRET
  return ''
}

/** Lazily creates and caches the process-wide Better Auth instance. */
export function getAuth(): Auth {
  if (cached) return cached

  assertAuthSecretConfigured()
  const { db } = getDatabase()

  const google = authEnvironment.google
  const facebook = authEnvironment.facebook
  const microsoft = authEnvironment.microsoft
  const secureCookies = authEnvironment.siteUrl.startsWith('https://')

  const socialProviders: NonNullable<BetterAuthOptions['socialProviders']> = {}
  if (google) socialProviders.google = google
  if (facebook) socialProviders.facebook = facebook
  if (microsoft)
    socialProviders.microsoft = { ...microsoft, tenantId: 'common' }

  const options: BetterAuthOptions = {
    baseURL: authEnvironment.baseUrl,
    secret: currentSecret(),
    database: drizzleAdapter(db, { provider: 'sqlite', schema: authTables }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: MIN_PASSWORD_LENGTH,
      maxPasswordLength: MAX_PASSWORD_LENGTH,
      requireEmailVerification: smtpConfigured,
      revokeSessionsOnPasswordReset: true,
      password: {
        hash: hashPassword,
        verify: ({ hash, password }) => verifyPassword(hash, password),
      },
      sendResetPassword: async ({ user, url }) => {
        await sendAuthEmail({
          to: user.email,
          subject: 'Recupera tu contraseña de Documovia',
          text: `Sigue este enlace para restablecer tu contraseña: 
          ${url}`,
        })
      },
    },
    emailVerification: smtpConfigured
      ? {
          sendOnSignUp: true,
          sendOnSignIn: true,
          sendVerificationEmail: async ({ user, url }) => {
            await sendAuthEmail({
              to: user.email,
              subject: 'Verifica tu correo en Documovia',
              text: `Verifica tu correo siguiendo este enlace: 
              ${url}`,
            })
          },
        }
      : undefined,
    socialProviders,
    user: {
      deleteUser: {
        enabled: true,
        beforeDelete: async (user) => {
          const storage = getStorageProvider()
          const keys =
            await getDocumentRepository().listResourceStorageKeysByOwner(
              user.id,
            )
          for (const key of keys) {
            try {
              await storage.delete(key)
            } catch {
              // Best-effort cleanup: individual blob failures must not block
              // the account deletion itself.
            }
          }
        },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7,
      updateAge: 60 * 60 * 24,
      cookieCache: { enabled: true, maxAge: 60 },
    },
    rateLimit: {
      enabled: true,
      window: 10,
      max: 100,
      storage: 'database',
    },
    trustedOrigins: [authEnvironment.siteUrl],
    advanced: {
      defaultCookieAttributes: {
        sameSite: 'lax',
        httpOnly: true,
        secure: secureCookies,
      },
    },
  }

  cached = betterAuth(options)
  return cached
}
