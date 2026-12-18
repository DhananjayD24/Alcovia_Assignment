import { listStudents } from '../services/student.service.js'
import { text, student_id } from '../schemas/tools.schema.js'
import { z } from 'zod'

export const registry = new Map([
  ['list_students', {
    description: "Find students you can act for by optional partial name. If several match, ask which student before using an ID.",
    schema: z.strictObject({ name: text.optional() }),
    run: listStudents
  }],
])

export function catalog() {
  return Array.from(registry, ([name, tool]) => ({
    name, description: tool.description, parameters: z.toJSONSchema(tool.schema, { io: 'input' })
  }))
}
