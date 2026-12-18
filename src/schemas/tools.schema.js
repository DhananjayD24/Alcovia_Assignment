import { z } from 'zod'

export const text = z.string().trim().min(1)
export const student_id = z.string().min(1).describe('Exact ID returned by list_students')
export const envelope = z.strictObject({
  caller_id: z.string().min(1),
  role: z.enum(['teen', 'parent', 'coach']),
  args: z.record(z.string(), z.unknown())
})
