import { z } from 'zod'

export const setupSchema = z.object({
  masterPassword: z.string().min(8, 'Master password must be at least 8 characters'),
})

export const unlockSchema = z.object({
  masterPassword: z.string().min(1, 'Master password is required'),
})

export type SetupInput = z.infer<typeof setupSchema>
export type UnlockInput = z.infer<typeof unlockSchema>
