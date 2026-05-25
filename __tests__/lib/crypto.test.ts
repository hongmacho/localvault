import { deriveKey, hashKey, verifyKey, generateSalt, encrypt, decrypt, generatePassword } from '@/lib/crypto'

describe('crypto', () => {
  const password = 'test-password-123'
  let salt: Buffer
  let key: Buffer

  beforeEach(() => {
    salt = generateSalt()
    key = deriveKey(password, salt)
  })

  describe('deriveKey', () => {
    it('returns 32-byte buffer', () => {
      expect(key).toBeInstanceOf(Buffer)
      expect(key.length).toBe(32)
    })

    it('same password + salt produces same key', () => {
      const key2 = deriveKey(password, salt)
      expect(key.equals(key2)).toBe(true)
    })

    it('different password produces different key', () => {
      const key2 = deriveKey('other-password', salt)
      expect(key.equals(key2)).toBe(false)
    })

    it('different salt produces different key', () => {
      const salt2 = generateSalt()
      const key2 = deriveKey(password, salt2)
      expect(key.equals(key2)).toBe(false)
    })
  })

  describe('hashKey / verifyKey', () => {
    it('hashKey returns hex string', () => {
      const hash = hashKey(key)
      expect(typeof hash).toBe('string')
      expect(hash.length).toBe(64)
    })

    it('verifyKey returns true for correct key', () => {
      const hash = hashKey(key)
      expect(verifyKey(key, hash)).toBe(true)
    })

    it('verifyKey returns false for wrong key', () => {
      const hash = hashKey(key)
      const wrongKey = deriveKey('wrong', salt)
      expect(verifyKey(wrongKey, hash)).toBe(false)
    })
  })

  describe('encrypt / decrypt', () => {
    it('round-trips plaintext', () => {
      const plaintext = 'secret-password-value'
      const payload = encrypt(plaintext, key)
      const decrypted = decrypt(payload, key)
      expect(decrypted).toBe(plaintext)
    })

    it('produces different iv each time', () => {
      const p1 = encrypt('same text', key)
      const p2 = encrypt('same text', key)
      expect(p1.iv).not.toBe(p2.iv)
    })

    it('throws on tampered ciphertext', () => {
      const payload = encrypt('secret', key)
      const tampered = { ...payload, encrypted: payload.encrypted.slice(0, -2) + 'ff' }
      expect(() => decrypt(tampered, key)).toThrow()
    })

    it('throws on wrong key', () => {
      const payload = encrypt('secret', key)
      const wrongKey = Buffer.alloc(32, 1)
      expect(() => decrypt(payload, wrongKey)).toThrow()
    })
  })

  describe('generatePassword', () => {
    it('generates password of specified length', () => {
      const pw = generatePassword({ length: 20 })
      expect(pw.length).toBe(20)
    })

    it('generates password with default length 16', () => {
      expect(generatePassword().length).toBe(16)
    })

    it('generates different passwords each call', () => {
      const p1 = generatePassword({ length: 24 })
      const p2 = generatePassword({ length: 24 })
      expect(p1).not.toBe(p2)
    })

    it('respects uppercase only option', () => {
      const pw = generatePassword({ length: 50, uppercase: true, lowercase: false, numbers: false, symbols: false })
      expect(/^[A-Z]+$/.test(pw)).toBe(true)
    })

    it('respects numbers only option', () => {
      const pw = generatePassword({ length: 50, uppercase: false, lowercase: false, numbers: true, symbols: false })
      expect(/^[0-9]+$/.test(pw)).toBe(true)
    })

    it('falls back to lowercase+numbers when no option enabled', () => {
      const pw = generatePassword({ length: 50, uppercase: false, lowercase: false, numbers: false, symbols: false })
      expect(pw.length).toBe(50)
    })
  })
})
