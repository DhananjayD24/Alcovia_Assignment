import { z } from 'zod'

export const registry = new Map()

export function catalog() {
  return Array.from(registry, ([name, tool]) => ({
    name, description: tool.description, parameters: z.toJSONSchema(tool.schema, { io: 'input' })
  }))
}
