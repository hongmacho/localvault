import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const vaultSettings = sqliteTable('vault_settings', {
  id: text('id').primaryKey(),
  salt: text('salt').notNull(),
  keyHash: text('key_hash').notNull(),
  createdAt: integer('created_at').notNull(),
})

export const credentials = sqliteTable('credentials', {
  id: text('id').primaryKey(),
  category: text('category').notNull().default('Login'),
  name: text('name').notNull(),
  username: text('username').notNull().default(''),
  encryptedData: text('encrypted_data').notNull(),
  iv: text('iv').notNull(),
  tag: text('tag').notNull(),
  url: text('url').notNull().default(''),
  createdAt: integer('created_at').notNull(),
  updatedAt: integer('updated_at').notNull(),
})
