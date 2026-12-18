import process from 'node:process'
import fs from 'node:fs'
import path from 'node:path'
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'

const MIGRATIONS_FOLDER = 'src/infrastructure/db/migrations'
const BUSY_TIMEOUT_MS = 5000

function getDatabasePath(): string {
  const configured = process.env.DATABASE_PATH?.trim()
  if (!configured) {
    throw new Error(
      'DATABASE_PATH is not set. Define it in .env (see .env.example) before running migrations.',
    )
  }
  return path.resolve(configured)
}

function main(): void {
  const databasePath = getDatabasePath()
  const migrationsFolder = path.resolve(MIGRATIONS_FOLDER)

  if (!fs.existsSync(migrationsFolder)) {
    throw new Error(`Migrations folder not found: ${migrationsFolder}`)
  }

  fs.mkdirSync(path.dirname(databasePath), { recursive: true })

  const sqlite = new Database(databasePath, { timeout: BUSY_TIMEOUT_MS })
  try {
    // ADR-004: WAL y foreign keys se activan en cada conexión.
    sqlite.pragma('journal_mode = WAL')
    sqlite.pragma('foreign_keys = ON')

    const db = drizzle(sqlite)
    // Drizzle registra las migraciones aplicadas: repetir el comando es inocuo.
    migrate(db, { migrationsFolder })
    console.log(`[migrate] database up to date: ${databasePath}`)
  } finally {
    sqlite.close()
  }
}

try {
  main()
} catch (error: unknown) {
  console.error(
    `[migrate] ${error instanceof Error ? error.message : String(error)}`,
  )
  process.exitCode = 1
}
