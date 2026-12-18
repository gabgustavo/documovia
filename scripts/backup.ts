import process from 'node:process'
import fs from 'node:fs'
import path from 'node:path'
import Database from 'better-sqlite3'

const DEFAULT_BACKUP_DIR = 'data/backups'
const BUSY_TIMEOUT_MS = 5000
const INTEGRITY_OK = 'ok'

let createdBackupDir: string | undefined

function requireEnv(name: string): string {
  const value = process.env[name]?.trim()
  if (!value) {
    throw new Error(
      `${name} is not set. Define it in .env (see .env.example) before backing up.`,
    )
  }
  return value
}

function uniqueBackupDir(root: string): string {
  const base = path.join(root, new Date().toISOString().replace(/[:.]/g, '-'))
  let candidate = base
  let suffix = 1
  while (fs.existsSync(candidate)) {
    candidate = `${base}-${suffix}`
    suffix += 1
  }
  return candidate
}

function setPrivatePermissions(directory: string): void {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name)
    if (entry.isDirectory()) {
      fs.chmodSync(entryPath, 0o700)
      setPrivatePermissions(entryPath)
    } else if (entry.isFile()) {
      fs.chmodSync(entryPath, 0o600)
    }
  }
}

function countFiles(directory: string): number {
  let count = 0
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const entryPath = path.join(directory, entry.name)
    if (entry.isDirectory()) {
      count += countFiles(entryPath)
    } else if (entry.isFile()) {
      count += 1
    }
  }
  return count
}

function copyUploads(uploadDir: string, destination: string): number {
  if (!fs.existsSync(uploadDir)) {
    console.warn(`[backup] uploads directory not found; skipped: ${uploadDir}`)
    return 0
  }
  fs.cpSync(uploadDir, destination, { recursive: true, force: true })
  return countFiles(destination)
}

function finalizeBackup(databaseFile: string): void {
  // La copia hereda el modo WAL del origen. Se checkpointa y se convierte a
  // modo DELETE para que el backup sea un único archivo autocontenido.
  const backup = new Database(databaseFile, { fileMustExist: true })
  try {
    backup.pragma('wal_checkpoint(TRUNCATE)')
    backup.pragma('journal_mode = DELETE')
  } finally {
    backup.close()
  }
}

function verifyIntegrity(databaseFile: string): void {
  const check = new Database(databaseFile, {
    readonly: true,
    fileMustExist: true,
  })
  try {
    const result = check.pragma('integrity_check', { simple: true })
    if (result !== INTEGRITY_OK) {
      throw new Error(
        `integrity_check failed for ${databaseFile}: ${String(result)}`,
      )
    }
  } finally {
    check.close()
  }
}

async function main(): Promise<void> {
  const databasePath = path.resolve(requireEnv('DATABASE_PATH'))
  const uploadDir = path.resolve(requireEnv('UPLOAD_DIR'))
  const backupRoot = path.resolve(
    process.env.BACKUP_DIR?.trim() || DEFAULT_BACKUP_DIR,
  )

  if (!fs.existsSync(databasePath)) {
    throw new Error(`Database file not found: ${databasePath}`)
  }

  const backupDir = uniqueBackupDir(backupRoot)
  fs.mkdirSync(backupDir, { recursive: true, mode: 0o700 })
  createdBackupDir = backupDir

  const backupFile = path.join(backupDir, path.basename(databasePath))

  const source = new Database(databasePath, {
    fileMustExist: true,
    timeout: BUSY_TIMEOUT_MS,
  })
  try {
    // API de backup de SQLite: instantánea consistente incluso en modo WAL.
    // Nunca se copia el archivo activo con cp.
    const metadata = await source.backup(backupFile)
    console.log(`[backup] database snapshot: ${metadata.totalPages} pages`)
  } finally {
    source.close()
  }

  finalizeBackup(backupFile)
  verifyIntegrity(backupFile)

  const uploadedFiles = copyUploads(uploadDir, path.join(backupDir, 'uploads'))
  setPrivatePermissions(backupDir)
  console.log(
    `[backup] completed: ${backupDir} (${uploadedFiles} files in uploads)`,
  )
}

main().catch((error: unknown) => {
  console.error(
    `[backup] ${error instanceof Error ? error.message : String(error)}`,
  )
  if (createdBackupDir) {
    fs.rmSync(createdBackupDir, { recursive: true, force: true })
    console.error(`[backup] removed incomplete backup: ${createdBackupDir}`)
  }
  process.exitCode = 1
})
