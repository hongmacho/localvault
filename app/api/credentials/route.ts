import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getSessionKey, SESSION_COOKIE } from '@/lib/session'
import { encrypt, decrypt } from '@/lib/crypto'
import { createCredentialSchema } from '@/lib/validations/credential.schema'
import { findAllCredentials, createCredential } from '@/repositories/credential.repository'
import type { Category } from '@/lib/utils'

async function requireKey() {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return null
  return getSessionKey(token)
}

export async function GET(req: Request) {
  const key = await requireKey()
  if (!key) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const category = searchParams.get('category') as Category | null
  const search = searchParams.get('search') ?? undefined

  const rows = await findAllCredentials({ category: category ?? undefined, search })
  const data = rows.map((row) => {
    try {
      const decrypted = JSON.parse(decrypt({ encrypted: row.encryptedData, iv: row.iv, tag: row.tag }, key))
      return {
        id: row.id,
        category: row.category,
        name: row.name,
        username: row.username,
        url: row.url,
        password: decrypted.password ?? '',
        notes: decrypted.notes ?? '',
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
      }
    } catch {
      return null
    }
  }).filter(Boolean)

  return NextResponse.json({ success: true, data })
}

export async function POST(req: Request) {
  const key = await requireKey()
  if (!key) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await req.json()
    const parsed = createCredentialSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 })
    }

    const { category, name, username, password, url, notes } = parsed.data
    const sensitiveData = JSON.stringify({ password, notes })
    const { encrypted, iv, tag } = encrypt(sensitiveData, key)

    const credential = await createCredential({ category, name, username, encryptedData: encrypted, iv, tag, url })

    return NextResponse.json({
      success: true,
      data: { id: credential.id, category, name, username, url, password, notes, createdAt: credential.createdAt, updatedAt: credential.updatedAt },
    }, { status: 201 })
  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
