import { eq, like, or } from 'drizzle-orm'
import { db } from '@/db'
import { credentials } from '@/db/schema'
import { generateId } from '@/lib/utils'
import type { Category } from '@/lib/utils'

export interface Credential {
  id: string
  category: string
  name: string
  username: string
  encryptedData: string
  iv: string
  tag: string
  url: string
  createdAt: number
  updatedAt: number
}

export interface CredentialFilters {
  category?: Category
  search?: string
}

export async function findAllCredentials(filters?: CredentialFilters): Promise<Credential[]> {
  let query = db.select().from(credentials).$dynamic()
  const conditions = []
  if (filters?.category) {
    conditions.push(eq(credentials.category, filters.category))
  }
  if (filters?.search) {
    const term = `%${filters.search}%`
    conditions.push(or(like(credentials.name, term), like(credentials.username, term), like(credentials.url, term))!)
  }
  if (conditions.length > 0) {
    const { and } = await import('drizzle-orm')
    query = query.where(and(...conditions))
  }
  return query.orderBy(credentials.updatedAt).all() as Credential[]
}

export async function findCredentialById(id: string): Promise<Credential | null> {
  const rows = db.select().from(credentials).where(eq(credentials.id, id)).limit(1).all()
  return (rows[0] as Credential) ?? null
}

export async function createCredential(data: {
  category: string
  name: string
  username: string
  encryptedData: string
  iv: string
  tag: string
  url: string
}): Promise<Credential> {
  const now = Date.now()
  const id = generateId()
  const row = { id, ...data, createdAt: now, updatedAt: now }
  db.insert(credentials).values(row).run()
  return row as Credential
}

export async function updateCredential(
  id: string,
  data: Partial<{
    category: string
    name: string
    username: string
    encryptedData: string
    iv: string
    tag: string
    url: string
  }>
): Promise<Credential | null> {
  const existing = await findCredentialById(id)
  if (!existing) return null
  const updated = { ...data, updatedAt: Date.now() }
  db.update(credentials).set(updated).where(eq(credentials.id, id)).run()
  return { ...existing, ...updated } as Credential
}

export async function deleteCredential(id: string): Promise<boolean> {
  const existing = await findCredentialById(id)
  if (!existing) return false
  db.delete(credentials).where(eq(credentials.id, id)).run()
  return true
}
