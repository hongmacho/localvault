import { eq } from 'drizzle-orm'
import { db } from '@/db'
import { vaultSettings } from '@/db/schema'
import { generateId } from '@/lib/utils'

export interface VaultSetting {
  id: string
  salt: string
  keyHash: string
  createdAt: number
}

export async function getVaultSettings(): Promise<VaultSetting | null> {
  const rows = db.select().from(vaultSettings).limit(1).all()
  return rows[0] ?? null
}

export async function createVaultSettings(salt: string, keyHash: string): Promise<VaultSetting> {
  const now = Date.now()
  const id = generateId()
  db.insert(vaultSettings).values({ id, salt, keyHash, createdAt: now }).run()
  return { id, salt, keyHash, createdAt: now }
}

export async function isVaultInitialized(): Promise<boolean> {
  const settings = await getVaultSettings()
  return settings !== null
}

export async function deleteVaultSettings(id: string): Promise<void> {
  db.delete(vaultSettings).where(eq(vaultSettings.id, id)).run()
}
