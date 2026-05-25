import crypto from 'crypto'

const ITERATIONS = 100000
const KEY_LENGTH = 32
const ALGORITHM = 'aes-256-gcm'

export function deriveKey(password: string, salt: Buffer): Buffer {
  return crypto.pbkdf2Sync(password, salt, ITERATIONS, KEY_LENGTH, 'sha256')
}

export function hashKey(key: Buffer): string {
  return crypto.createHmac('sha256', key).update('localvault-verify').digest('hex')
}

export function verifyKey(key: Buffer, storedHash: string): boolean {
  return hashKey(key) === storedHash
}

export function generateSalt(): Buffer {
  return crypto.randomBytes(32)
}

export interface EncryptedPayload {
  encrypted: string
  iv: string
  tag: string
}

export function encrypt(text: string, key: Buffer): EncryptedPayload {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv)
  let encrypted = cipher.update(text, 'utf8', 'hex')
  encrypted += cipher.final('hex')
  const tag = cipher.getAuthTag()
  return {
    encrypted,
    iv: iv.toString('hex'),
    tag: tag.toString('hex'),
  }
}

export function decrypt(payload: EncryptedPayload, key: Buffer): string {
  const decipher = crypto.createDecipheriv(ALGORITHM, key, Buffer.from(payload.iv, 'hex'))
  decipher.setAuthTag(Buffer.from(payload.tag, 'hex'))
  let decrypted = decipher.update(payload.encrypted, 'hex', 'utf8')
  decrypted += decipher.final('utf8')
  return decrypted
}

export interface GenerateOptions {
  length?: number
  uppercase?: boolean
  lowercase?: boolean
  numbers?: boolean
  symbols?: boolean
}

export function generatePassword(options: GenerateOptions = {}): string {
  const { length = 16, uppercase = true, lowercase = true, numbers = true, symbols = false } = options
  const chars = {
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    lowercase: 'abcdefghijklmnopqrstuvwxyz',
    numbers: '0123456789',
    symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
  }
  let charset = ''
  if (uppercase) charset += chars.uppercase
  if (lowercase) charset += chars.lowercase
  if (numbers) charset += chars.numbers
  if (symbols) charset += chars.symbols
  if (!charset) charset = chars.lowercase + chars.numbers

  const bytes = crypto.randomBytes(length)
  return Array.from(bytes)
    .map((b) => charset[b % charset.length])
    .join('')
}
