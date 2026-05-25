import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { setupSchema } from '@/lib/validations/vault.schema'
import { deriveKey, generateSalt, hashKey } from '@/lib/crypto'
import { createSession, SESSION_COOKIE } from '@/lib/session'
import { createVaultSettings, isVaultInitialized } from '@/repositories/vault.repository'

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const parsed = setupSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ success: false, error: parsed.error.issues[0].message }, { status: 400 })
    }

    const initialized = await isVaultInitialized()
    if (initialized) {
      return NextResponse.json({ success: false, error: 'Vault already initialized' }, { status: 409 })
    }

    const salt = generateSalt()
    const key = deriveKey(parsed.data.masterPassword, salt)
    const keyHash = hashKey(key)

    await createVaultSettings(salt.toString('hex'), keyHash)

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
