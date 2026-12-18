import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import process from 'node:process'
import Database from 'better-sqlite3'
import { drizzle, type BetterSQLite3Database } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { account, rateLimit, session, user, verification } from '../auth/schema'
import { document, resource, schemaMigrations } from './schema'

export const schema = {
  user,
  session,
  account,
  verification,
  rateLimit,
  document,
  resource,
  schemaMigrations,
}

export type AppDatabase = BetterSQLite3Database<typeof schema>

export interface DatabaseBundle {
  sqlite: Database.Database
  db: AppDatabase
}

/** Opens a SQLite database with the pragmas required by Documovia (ADR-004). */
export function createDatabase(path: string): DatabaseBundle {
  mkdirSync(dirname(path), { recursive: true })
  const sqlite = new Database(path)
  sqlite.pragma('journal_mode = WAL')
  sqlite.pragma('foreign_keys = ON')
  sqlite.pragma('busy_timeout = 5000')
  sqlite.pragma('synchronous = NORMAL')
  return { sqlite, db: drizzle(sqlite, { schema }) }
}

export function defaultDatabasePath(): string {
  return process.env.DATABASE_PATH ?? './data/documovia.db'
}

/** Locates the versioned migration files, resolvable in both dev and the Docker runtime. */
export function migrationsFolder(): string {
  return (
    process.env.MIGRATIONS_FOLDER?.trim() ||
    resolve(process.cwd(), 'src/infrastructure/db/migrations')
  )
}

/** Applies pending SQLite migrations. Idempotent across restarts. */
export function migrateDatabase(db: AppDatabase): void {
  migrate(db, { migrationsFolder: migrationsFolder() })
}

let cached: DatabaseBundle | undefined

/**
 * Lazily creates, migrates and caches the process-wide database connection.
 * Migrations run on first access so the running schema is always current.
 */
export function getDatabase(): DatabaseBundle {
  if (!cached) {
    cached = createDatabase(defaultDatabasePath())
    migrateDatabase(cached.db)
  }
  return cached
}
