import crypto from 'crypto'

const SESSION_MAP = new Map<string, { key: Buffer; expires: number }>()
const SESSION_TTL = 30 * 60 * 1000

export const SESSION_COOKIE = 'lv_session'

export function createSession(key: Buffer): string {
  const token = crypto.randomBytes(32).toString('hex')
  SESSION_MAP.set(token, { key, expires: Date.now() + SESSION_TTL })
  return token
}

export function getSessionKey(token: string): Buffer | null {
  const session = SESSION_MAP.get(token)
  if (!session || session.expires < Date.now()) {
    SESSION_MAP.delete(token)
    return null
  }
  session.expires = Date.now() + SESSION_TTL
  return session.key
}

export function deleteSession(token: string): void {
  SESSION_MAP.delete(token)
}
