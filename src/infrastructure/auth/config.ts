import process from 'node:process'

// Astro exposes `.env` via `import.meta.env`, not `process.env`. Load it here so
// this module works both inside Astro and when imported directly (scripts and
// tests). Existing environment variables take precedence, and a missing `.env`
// (e.g. Docker) is ignored.
try {
  process.loadEnvFile()
} catch {
  // `.env` may not exist in production where variables are injected directly.
}

function readEnv(name: string): string {
  return process.env[name]?.trim() ?? ''
}

function readBooleanEnv(name: string, defaultValue: boolean): boolean {
  const value = readEnv(name).toLowerCase()
  if (value === '') return defaultValue
  return value === 'true' || value === '1' || value === 'yes'
}

function optionalCredential(clientId: string, clientSecret: string) {
  return clientId && clientSecret ? { clientId, clientSecret } : null
}

const siteUrl = readEnv('PUBLIC_SITE_URL') || 'http://localhost:4321'

// Facebook login is hidden from the UI while its credentials remain configured.
const facebookEnabled = readBooleanEnv('FACEBOOK_ENABLED', true)

export const authEnvironment = {
  siteUrl,
  baseUrl: readEnv('BETTER_AUTH_URL') || siteUrl,
  secret: readEnv('BETTER_AUTH_SECRET'),
  google: optionalCredential(
    readEnv('GOOGLE_CLIENT_ID'),
    readEnv('GOOGLE_CLIENT_SECRET'),
  ),
  facebook: optionalCredential(
    readEnv('FACEBOOK_CLIENT_ID'),
    readEnv('FACEBOOK_CLIENT_SECRET'),
  ),
  microsoft: optionalCredential(
    readEnv('MICROSOFT_CLIENT_ID'),
    readEnv('MICROSOFT_CLIENT_SECRET'),
  ),
  smtp: {
    host: readEnv('SMTP_HOST'),
    port: Number.parseInt(readEnv('SMTP_PORT') || '0', 10),
    user: readEnv('SMTP_USER'),
    password: readEnv('SMTP_PASSWORD'),
    from: readEnv('EMAIL_FROM'),
    fromName: readEnv('EMAIL_FROM_NAME'),
  },
} as const

export const smtpConfigured =
  authEnvironment.smtp.host.length > 0 &&
  Number.isInteger(authEnvironment.smtp.port) &&
  authEnvironment.smtp.port > 0 &&
  authEnvironment.smtp.port <= 65535 &&
  authEnvironment.smtp.from.length > 0

/** Capabilities exposed to the UI; never contains secrets. */
export const authCapabilities = {
  emailPassword: true,
  emailVerification: smtpConfigured,
  passwordRecovery: smtpConfigured,
  google: authEnvironment.google !== null,
  facebook: facebookEnabled && authEnvironment.facebook !== null,
  microsoft: authEnvironment.microsoft !== null,
} as const

export function assertAuthSecretConfigured(): void {
  const isProduction = process.env.NODE_ENV === 'production'
  if (isProduction && authEnvironment.secret.length < 32) {
    throw new Error(
      'BETTER_AUTH_SECRET must contain at least 32 characters in production',
    )
  }
}
