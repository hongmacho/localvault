import { z } from 'zod'
import { CATEGORIES } from '../utils'

export const createCredentialSchema = z.object({
  category: z.enum(CATEGORIES),
  name: z.string().min(1, 'Name is required').max(100),
  username: z.string().max(200).default(''),
  password: z.string().default(''),
  url: z.string().max(500).default(''),
  notes: z.string().max(2000).default(''),
})

export const updateCredentialSchema = createCredentialSchema.partial()

export type CreateCredentialInput = z.infer<typeof createCredentialSchema>
export type UpdateCredentialInput = z.infer<typeof updateCredentialSchema>
