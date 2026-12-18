import { getRoadmap } from '../services/roadmap.service.js'
import { listStudents } from '../services/student.service.js'
import { text, student_id } from '../schemas/tools.schema.js'
import { z } from 'zod'

export const registry = new Map([
  ['list_students', {
    description: "Find students you can act for by optional partial name. If several match, ask which student before using an ID.",
    schema: z.strictObject({ name: text.optional() }),
    run: listStudents
  }],
  ['get_roadmap', {
    description: "Read goals and milestone statuses for one authorized ID. On needs_clarification ask the coach to reconcile conflicting records. Never infer missing goals.",
    schema: z.strictObject({ student_id }),
    run: getRoadmap
  }],
])

export function catalog() {
  return Array.from(registry, ([name, tool]) => ({
    name, description: tool.description, parameters: z.toJSONSchema(tool.schema, { io: 'input' })
  }))
}
