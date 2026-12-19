import { execSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const TMP_DIR = path.resolve('tests/e2e/.tmp')

export default function globalSetup(): void {
  fs.rmSync(TMP_DIR, { recursive: true, force: true })
  fs.mkdirSync(path.join(TMP_DIR, 'uploads'), { recursive: true })

  execSync('pnpm build', { stdio: 'inherit' })

  execSync('pnpm exec tsx scripts/migrate.ts', {
    env: {
      ...process.env,
      DATABASE_PATH: path.join(TMP_DIR, 'documovia.db'),
      UPLOAD_DIR: path.join(TMP_DIR, 'uploads'),
    },
    stdio: 'inherit',
  })
}
