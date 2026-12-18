import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import {
  createDatabase,
  type DatabaseBundle,
} from '../../src/infrastructure/db/client'

const migrationsFolder = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../src/infrastructure/db/migrations',
)

describe('database migrations', () => {
  let bundle: DatabaseBundle

  beforeAll(() => {
    const dir = mkdtempSync(join(tmpdir(), 'documovia-migrations-'))
    bundle = createDatabase(join(dir, 'test.db'))
    migrate(bundle.db, { migrationsFolder })
  })

  afterAll(() => {
    bundle.sqlite.close()
    rmSync(dirname(bundle.sqlite.name), { recursive: true, force: true })
  })

  it('creates every table required by the auth and document layers', () => {
    const rows = bundle.sqlite
      .prepare(
        "select name from sqlite_master where type = 'table' order by name",
      )
      .all() as { name: string }[]
    const names = rows.map((row) => row.name)

    expect(names).toContain('rate_limit')
    expect(names).toContain('user')
    expect(names).toContain('session')
    expect(names).toContain('account')
    expect(names).toContain('verification')
    expect(names).toContain('document')
    expect(names).toContain('resource')
  })

  it('is idempotent when migrations are applied twice', () => {
    expect(() => migrate(bundle.db, { migrationsFolder })).not.toThrow()
  })
})
