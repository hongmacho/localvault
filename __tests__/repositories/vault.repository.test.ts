import { vaultSettings } from '@/db/schema'

jest.mock('@/db', () => {
  const { createTestDb } = require('../helpers/testDb')
  const { db } = createTestDb()
  return { db, runMigrations: jest.fn() }
})

import { db } from '@/db'
import {
  getVaultSettings,
  createVaultSettings,
  isVaultInitialized,
  deleteVaultSettings,
} from '@/repositories/vault.repository'

beforeEach(() => {
  db.delete(vaultSettings).run()
})

describe('vault.repository', () => {
  describe('getVaultSettings', () => {
    it('returns null when no settings exist', async () => {
      const result = await getVaultSettings()
      expect(result).toBeNull()
    })

    it('returns existing settings', async () => {
      await createVaultSettings('salt123', 'hash456')
      const result = await getVaultSettings()
      expect(result).not.toBeNull()
      expect(result?.salt).toBe('salt123')
      expect(result?.keyHash).toBe('hash456')
    })
  })

  describe('createVaultSettings', () => {
    it('creates and returns vault settings', async () => {
      const result = await createVaultSettings('mySalt', 'myHash')
      expect(result.id).toBeDefined()
      expect(result.salt).toBe('mySalt')
      expect(result.keyHash).toBe('myHash')
      expect(result.createdAt).toBeGreaterThan(0)
    })

    it('persists settings in db', async () => {
      await createVaultSettings('s', 'h')
      const fetched = await getVaultSettings()
      expect(fetched?.salt).toBe('s')
    })
  })

  describe('isVaultInitialized', () => {
    it('returns false when no settings', async () => {
      expect(await isVaultInitialized()).toBe(false)
    })

    it('returns true when settings exist', async () => {
      await createVaultSettings('salt', 'hash')
      expect(await isVaultInitialized()).toBe(true)
    })
  })

  describe('deleteVaultSettings', () => {
    it('deletes settings by id', async () => {
      const created = await createVaultSettings('salt', 'hash')
      await deleteVaultSettings(created.id)
      expect(await getVaultSettings()).toBeNull()
    })

    it('does nothing when id does not exist', async () => {
      await expect(deleteVaultSettings('nonexistent')).resolves.toBeUndefined()
    })
  })
})
