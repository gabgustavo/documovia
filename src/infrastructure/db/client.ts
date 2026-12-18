import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import process from 'node:process'
import Database from 'better-sqlite3'
import { drizzle, type BetterSQLite3Database } from 'drizzle-orm/better-sqlite3'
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

let cached: DatabaseBundle | undefined

/** Lazily creates and caches the process-wide database connection. */
export function getDatabase(): DatabaseBundle {
  cached ??= createDatabase(defaultDatabasePath())
  return cached
}
