import process from 'node:process'
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  dialect: 'sqlite',
  schema: [
    './src/infrastructure/db/schema.ts',
    './src/infrastructure/auth/schema.ts',
  ],
  out: './src/infrastructure/db/migrations',
  dbCredentials: {
    url: process.env.DATABASE_PATH ?? './data/documovia.db',
  },
  strict: true,
  verbose: true,
})
