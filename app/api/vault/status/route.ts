import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { getSessionKey, SESSION_COOKIE } from '@/lib/session'
import { isVaultInitialized } from '@/repositories/vault.repository'

export async function GET() {
  try {
    const initialized = await isVaultInitialized()
    const cookieStore = await cookies()
    const token = cookieStore.get(SESSION_COOKIE)?.value
    const unlocked = token ? getSessionKey(token) !== null : false
    return NextResponse.json({ success: true, data: { initialized, unlocked } })
  } catch {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 })
  }
}
