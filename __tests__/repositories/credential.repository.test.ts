import { credentials } from '@/db/schema'

jest.mock('@/db', () => {
  const { createTestDb } = require('../helpers/testDb')
  const { db } = createTestDb()
  return { db, runMigrations: jest.fn() }
})

import { db } from '@/db'
import {
  findAllCredentials,
  findCredentialById,
  createCredential,
  updateCredential,
  deleteCredential,
} from '@/repositories/credential.repository'

const base = {
  category: 'Login',
  name: 'Gmail',
  username: 'user@example.com',
  encryptedData: 'enc',
  iv: 'iv1',
  tag: 'tag1',
  url: 'https://gmail.com',
}

beforeEach(() => {
  db.delete(credentials).run()
})

describe('credential.repository', () => {
  describe('createCredential', () => {
    it('creates and returns a credential', async () => {
      const result = await createCredential(base)
      expect(result.id).toBeDefined()
      expect(result.name).toBe('Gmail')
      expect(result.createdAt).toBeGreaterThan(0)
      expect(result.updatedAt).toBeGreaterThan(0)
    })
  })

  describe('findAllCredentials', () => {
    it('returns all credentials when no filters', async () => {
      await createCredential(base)
      await createCredential({ ...base, name: 'GitHub', username: 'dev@example.com' })
      const result = await findAllCredentials()
      expect(result).toHaveLength(2)
    })

    it('filters by category', async () => {
      await createCredential(base)
      await createCredential({ ...base, name: 'Note1', category: 'Note' })
      const result = await findAllCredentials({ category: 'Note' })
      expect(result).toHaveLength(1)
      expect(result[0].category).toBe('Note')
    })

    it('filters by search term on name', async () => {
      await createCredential(base)
      await createCredential({ ...base, name: 'GitHub' })
      const result = await findAllCredentials({ search: 'git' })
      expect(result).toHaveLength(1)
      expect(result[0].name).toBe('GitHub')
    })

    it('filters by search term on username', async () => {
      await createCredential(base)
      await createCredential({ ...base, name: 'Other', username: 'admin@corp.com' })
      const result = await findAllCredentials({ search: 'admin' })
      expect(result).toHaveLength(1)
      expect(result[0].username).toBe('admin@corp.com')
    })

    it('filters by search term on url', async () => {
      await createCredential(base)
      await createCredential({ ...base, name: 'Other', url: 'https://corp.internal' })
      const result = await findAllCredentials({ search: 'corp' })
      expect(result).toHaveLength(1)
    })

    it('returns empty array when no match', async () => {
      await createCredential(base)
      const result = await findAllCredentials({ search: 'zzznomatch' })
      expect(result).toHaveLength(0)
    })

    it('applies both category and search filters', async () => {
      await createCredential(base)
      await createCredential({ ...base, name: 'GitHub', category: 'Login' })
      await createCredential({ ...base, name: 'GitHub Note', category: 'Note' })
      const result = await findAllCredentials({ category: 'Login', search: 'git' })
      expect(result).toHaveLength(1)
      expect(result[0].name).toBe('GitHub')
    })
  })

  describe('findCredentialById', () => {
    it('returns null for unknown id', async () => {
      expect(await findCredentialById('unknown')).toBeNull()
    })

    it('returns credential by id', async () => {
      const created = await createCredential(base)
      const found = await findCredentialById(created.id)
      expect(found?.id).toBe(created.id)
      expect(found?.name).toBe('Gmail')
    })
  })

  describe('updateCredential', () => {
    it('updates specified fields', async () => {
      const created = await createCredential(base)
      const updated = await updateCredential(created.id, { name: 'Updated Gmail' })
      expect(updated?.name).toBe('Updated Gmail')
      expect(updated?.username).toBe(base.username)
    })

    it('updates updatedAt timestamp', async () => {
      const created = await createCredential(base)
      await new Promise((r) => setTimeout(r, 5))
      const updated = await updateCredential(created.id, { name: 'New' })
      expect(updated?.updatedAt).toBeGreaterThanOrEqual(created.updatedAt)
    })

    it('returns null for unknown id', async () => {
      const result = await updateCredential('nonexistent', { name: 'X' })
      expect(result).toBeNull()
    })
  })

  describe('deleteCredential', () => {
    it('returns true and removes credential', async () => {
      const created = await createCredential(base)
      const result = await deleteCredential(created.id)
      expect(result).toBe(true)
      expect(await findCredentialById(created.id)).toBeNull()
    })

    it('returns false for unknown id', async () => {
      expect(await deleteCredential('unknown')).toBe(false)
    })
  })
})
