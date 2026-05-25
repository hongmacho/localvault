import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { unlockSchema } from '@/lib/validations/vault.schema'
import { deriveKey, verifyKey } from '@/lib/crypto'
import { createSession, SESSION_COOKIE } from '@/lib/session'
import { getVaultSettings, isVaultInitialized } from '@/repositories/vault.repository'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = unlockSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 })
    }

    const initialized = await isVaultInitialized()
    if (!initialized) {
      return NextResponse.json({ success: false, error: 'Vault not initialized' }, { status: 404 })
    }

    const settings = await getVaultSettings()
    if (!settings) {
      return NextResponse.json({ success: false, error: 'Vault not found' }, { status: 404 })
    }

    const salt = Buffer.from(settings.salt, 'hex')
    const key = deriveKey(parsed.data.masterPassword, salt)

    if (!verifyKey(key, settings.keyHash)) {
      return NextResponse.json({ success: false, error: 'Invalid master password' }, { status: 401 })
    }

    const token = createSession(key)
    const cookieStore = await cookies()
    cookieStore.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'strict',
      maxAge: 30 * 60,
    })

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
