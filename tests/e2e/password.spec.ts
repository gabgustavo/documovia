import { createHmac } from 'node:crypto'
import path from 'node:path'
import Database from 'better-sqlite3'
import { expect, test, type Page } from '@playwright/test'

/**
 * Password management on /account.
 *
 * These tests exercise the real HTTP + SQLite + cookie path. They seed an
 * OAuth-only user (a `google` account with no `credential` account) plus a
 * session row directly in the shared e2e database, then reproduce Better
 * Auth's signed session cookie (`better-auth.session_token`) to authenticate.
 *
 * The signing scheme is `encodeURIComponent(token + "." + base64(HMAC-SHA256(secret, token)))`.
 * The secret matches the one injected by the webServer config in
 * playwright.config.ts and is a test-only value, not a production secret.
 */

const SECRET = 'e2e-secret-1234567890-abcdefghijklmn'
const DB_PATH = path.resolve('tests/e2e/.tmp/documovia.db')
const BASE_URL = 'http://127.0.0.1:4321'

const OAUTH_EMAIL = 'oauth@example.com'
const NEW_PASSWORD = 'NewStr0ngPass!'

function signCookie(token: string): string {
  const signature = createHmac('sha256', SECRET).update(token).digest('base64')
  return encodeURIComponent(`${token}.${signature}`)
}

/**
 * Opens the shared e2e database with the same pragmas the application uses
 * (ADR-004). Without WAL mode and a busy timeout, a separate connection can
 * miss writes committed by the running server.
 */
function openDatabase(): Database.Database {
  const sqlite = new Database(DB_PATH)
  sqlite.pragma('journal_mode = WAL')
  sqlite.pragma('foreign_keys = ON')
  sqlite.pragma('busy_timeout = 5000')
  return sqlite
}

interface OAuthSeed {
  userId: string
  email: string
  sessionId: string
  token: string
  sessionCreatedAt: number
}

function seedOAuthUser(seed: OAuthSeed): void {
  const db = openDatabase()
  const now = Date.now()
  db.prepare(
    `INSERT INTO user (id, name, email, email_verified, image, created_at, updated_at)
     VALUES (?, ?, ?, 1, NULL, ?, ?)`,
  ).run(seed.userId, 'OAuth User', seed.email, now, now)
  db.prepare(
    `INSERT INTO account (id, account_id, provider_id, user_id, created_at, updated_at)
     VALUES (?, ?, 'google', ?, ?, ?)`,
  ).run(`${seed.userId}-google`, 'google-account-id', seed.userId, now, now)
  db.prepare(
    `INSERT INTO session (id, expires_at, token, created_at, updated_at, ip_address, user_agent, user_id)
     VALUES (?, ?, ?, ?, ?, NULL, NULL, ?)`,
  ).run(
    seed.sessionId,
    now + 7 * 24 * 60 * 60 * 1000,
    seed.token,
    seed.sessionCreatedAt,
    seed.sessionCreatedAt,
    seed.userId,
  )
  db.close()
}

async function authenticateOAuthSession(
  page: Page,
  token: string,
): Promise<void> {
  await page.context().addCookies([
    {
      name: 'better-auth.session_token',
      value: signCookie(token),
      url: BASE_URL,
      httpOnly: true,
      sameSite: 'Lax',
    },
  ])
}

test('an OAuth-only user sets a password and can then sign in by email', async ({
  page,
  request,
}) => {
  const seed: OAuthSeed = {
    userId: 'oauth-user',
    email: OAUTH_EMAIL,
    sessionId: 'oauth-session',
    token: 'oauth-session-token-0000000000000000',
    sessionCreatedAt: Date.now(),
  }
  seedOAuthUser(seed)

  await authenticateOAuthSession(page, seed.token)
  await page.goto('/account')

  // No local password yet: "Establecer contraseña" and no current-password field.
  await expect(
    page.getByRole('button', { name: 'Establecer contraseña' }),
  ).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Cambiar contraseña' }),
  ).toHaveCount(0)
  await expect(page.locator('#current-password')).toHaveCount(0)

  await page.fill('#new-password', NEW_PASSWORD)
  await page.fill('#confirm-password', NEW_PASSWORD)
  await page.click('#password-form button[type="submit"]')

  await expect(page.locator('#password-status')).toHaveText(
    'Contraseña establecida.',
  )

  // Reloading shows the credential provider linked to the same account,
  // alongside the original OAuth provider (no duplicated user).
  await page.reload()
  const providers = page.locator('.providers li')
  await expect(providers).toContainText(['Google', 'Correo y contraseña'])

  // The same account can now sign in by email and password. Sign-in verifies
  // the stored password with the project's Argon2id verifier, so a 200 here
  // proves the credential was persisted (and hashed), not stored in plaintext.
  const signIn = await request.post('/api/auth/sign-in/email', {
    data: { email: OAUTH_EMAIL, password: NEW_PASSWORD },
  })
  expect(signIn.ok()).toBeTruthy()

  // Exactly one user owns the email: linking a credential account must not
  // create a second user row.
  const db = openDatabase()
  const users = db
    .prepare('SELECT * FROM user WHERE email = ?')
    .all(OAUTH_EMAIL) as Array<{ id: string }>
  expect(users).toHaveLength(1)
  db.close()
})

test('requires recent reauthentication before setting the first password', async ({
  page,
}) => {
  const userId = 'oauth-stale-user'
  const seed: OAuthSeed = {
    userId,
    email: 'oauth-stale@example.com',
    sessionId: 'oauth-stale-session',
    token: 'oauth-stale-session-token-0000000000',
    sessionCreatedAt: Date.now() - 10 * 60 * 1000,
  }
  seedOAuthUser(seed)

  await authenticateOAuthSession(page, seed.token)
  await page.goto('/account')

  await page.fill('#new-password', NEW_PASSWORD)
  await page.fill('#confirm-password', NEW_PASSWORD)
  await page.click('#password-form button[type="submit"]')

  await expect(page.locator('#password-status')).toHaveText(
    /Reautenticación requerida/,
  )

  // No credential account should have been created for the stale session.
  const db = openDatabase()
  const credential = db
    .prepare(
      "SELECT * FROM account WHERE user_id = ? AND provider_id = 'credential'",
    )
    .get(userId)
  expect(credential).toBeUndefined()
  db.close()
})
