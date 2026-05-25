import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getSessionKey, SESSION_COOKIE } from '@/lib/session'
import { encrypt, decrypt } from '@/lib/crypto'
import { updateCredentialSchema } from '@/lib/validations/credential.schema'
import { findCredentialById, updateCredential, deleteCredential } from '@/repositories/credential.repository'

async function requireKey() {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return null
  return getSessionKey(token)
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const key = await requireKey()
  if (!key) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const row = await findCredentialById(id)
  if (!row) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 })

  try {
    const decrypted = JSON.parse(decrypt({ encrypted: row.encryptedData, iv: row.iv, tag: row.tag }, key))
    return NextResponse.json({
      success: true,
      data: { id: row.id, category: row.category, name: row.name, username: row.username, url: row.url, password: decrypted.password ?? '', notes: decrypted.notes ?? '', createdAt: row.createdAt, updatedAt: row.updatedAt },
    })
  } catch {
    return NextResponse.json({ success: false, error: 'Decryption failed' }, { status: 500 })
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const key = await requireKey()
  if (!key) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  try {
    const body = await req.json()
    const parsed = updateCredentialSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 })
    }

    const existing = await findCredentialById(id)
    if (!existing) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 })

    const existingDecrypted = JSON.parse(decrypt({ encrypted: existing.encryptedData, iv: existing.iv, tag: existing.tag }, key))
    const mergedSensitive = { password: existingDecrypted.password ?? '', notes: existingDecrypted.notes ?? '', ...Object.fromEntries(Object.entries({ password: parsed.data.password, notes: parsed.data.notes }).filter(([, v]) => v !== undefined)) }

    const { encrypted, iv, tag } = encrypt(JSON.stringify(mergedSensitive), key)
    const updated = await updateCredential(id, {
      ...(parsed.data.category && { category: parsed.data.category }),
      ...(parsed.data.name && { name: parsed.data.name }),
      ...(parsed.data.username !== undefined && { username: parsed.data.username }),
      ...(parsed.data.url !== undefined && { url: parsed.data.url }),
      encryptedData: encrypted, iv, tag,
    })

    if (!updated) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 })
    return NextResponse.json({ success: true, data: { ...updated, password: mergedSensitive.password, notes: mergedSensitive.notes } })
  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const key = await requireKey()
  if (!key) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const deleted = await deleteCredential(id)
  if (!deleted) return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 })
  return NextResponse.json({ success: true })
}
