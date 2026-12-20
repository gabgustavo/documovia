import { sql } from 'drizzle-orm'
import {
  index,
  integer,
  sqliteTable,
  text,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core'
import { user } from '../auth/schema'

export const document = sqliteTable(
  'document',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    publicId: text('public_uuid').notNull(),
    ownerId: text('owner_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    titleAuto: integer('title_auto', { mode: 'boolean' })
      .notNull()
      .default(false),
    contentJson: text('content_json').notNull(),
    schemaVersion: integer('schema_version').notNull().default(1),
    formatVersion: integer('format_version').notNull().default(1),
    thumbnailResourceId: integer('thumbnail_resource_id'),
    createdAt: text('created_at')
      .notNull()
      .default(sql`(CURRENT_TIMESTAMP)`),
    updatedAt: text('updated_at')
      .notNull()
      .default(sql`(CURRENT_TIMESTAMP)`),
    deletedAt: text('deleted_at'),
  },
  (table) => [
    uniqueIndex('document_public_uuid_idx').on(table.publicId),
    index('document_owner_updated_idx').on(
      table.ownerId,
      table.updatedAt,
      table.deletedAt,
    ),
  ],
)

export const resource = sqliteTable(
  'resource',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    publicId: text('public_uuid').notNull(),
    ownerId: text('owner_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
    documentId: integer('document_id').references(() => document.id, {
      onDelete: 'cascade',
    }),
    kind: text('kind', {
      enum: ['image', 'signature', 'thumbnail', 'avatar'],
    }).notNull(),
    mimeType: text('mime_type').notNull(),
    width: integer('width'),
    height: integer('height'),
    byteSize: integer('byte_size').notNull(),
    storageKey: text('storage_key').notNull(),
    createdAt: text('created_at')
      .notNull()
      .default(sql`(CURRENT_TIMESTAMP)`),
  },
  (table) => [
    uniqueIndex('resource_public_uuid_idx').on(table.publicId),
    index('resource_owner_idx').on(table.ownerId),
    index('resource_document_idx').on(table.documentId),
  ],
)

export const schemaMigrations = sqliteTable('schema_migrations', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  version: text('version').notNull().unique(),
  appliedAt: text('applied_at')
    .notNull()
    .default(sql`(CURRENT_TIMESTAMP)`),
})
