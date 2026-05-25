import { setupSchema, unlockSchema } from '@/lib/validations/vault.schema'
import { createCredentialSchema, updateCredentialSchema } from '@/lib/validations/credential.schema'

describe('vault.schema', () => {
  describe('setupSchema', () => {
    it('accepts valid password', () => {
      expect(setupSchema.safeParse({ masterPassword: 'secure123' }).success).toBe(true)
    })
    it('rejects short password', () => {
      expect(setupSchema.safeParse({ masterPassword: 'short' }).success).toBe(false)
    })
    it('rejects missing password', () => {
      expect(setupSchema.safeParse({}).success).toBe(false)
    })
  })

  describe('unlockSchema', () => {
    it('accepts any non-empty password', () => {
      expect(unlockSchema.safeParse({ masterPassword: 'x' }).success).toBe(true)
    })
    it('rejects empty password', () => {
      expect(unlockSchema.safeParse({ masterPassword: '' }).success).toBe(false)
    })
  })
})

describe('credential.schema', () => {
  describe('createCredentialSchema', () => {
    it('accepts full valid input', () => {
      const result = createCredentialSchema.safeParse({
        category: 'Login',
        name: 'Gmail',
        username: 'user@example.com',
        password: 'pass123',
        url: 'https://gmail.com',
        notes: 'main account',
      })
      expect(result.success).toBe(true)
    })

    it('accepts minimal input with defaults', () => {
      const result = createCredentialSchema.safeParse({ category: 'Note', name: 'Secret note' })
      expect(result.success).toBe(true)
      if (result.success) {
        expect(result.data.username).toBe('')
        expect(result.data.password).toBe('')
      }
    })

    it('rejects invalid category', () => {
      expect(createCredentialSchema.safeParse({ category: 'Invalid', name: 'test' }).success).toBe(false)
    })

    it('rejects empty name', () => {
      expect(createCredentialSchema.safeParse({ category: 'Login', name: '' }).success).toBe(false)
    })
  })

  describe('updateCredentialSchema', () => {
    it('accepts partial update', () => {
      expect(updateCredentialSchema.safeParse({ name: 'Updated name' }).success).toBe(true)
    })
    it('accepts empty object', () => {
      expect(updateCredentialSchema.safeParse({}).success).toBe(true)
    })
  })
})
