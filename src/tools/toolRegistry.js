import { logFeedback } from '../services/action.service.js'
import { escalateToCoach } from '../services/action.service.js'
import { rescheduleSession } from '../services/session.service.js'
import { searchFaqs } from '../services/faq.service.js'
import { getProgress } from '../services/progress.service.js'
import { listSessions } from '../services/session.service.js'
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
  ['list_sessions', {
    description: "List sessions earliest first. Upcoming means future scheduled starts, past uses elapsed starts. Omit status for all including cancellations. Use the returned session_id for moves.",
    schema: z.strictObject({ student_id, status: z.enum(['upcoming', 'past']).optional() }),
    run: listSessions
  }],
  ['get_progress', {
    description: "Read progress oldest first. Optional YYYY-MM-DD bounds are inclusive. Empty entries mean no logs for this period.",
    schema: z.strictObject({ student_id, from: z.iso.date().optional(), to: z.iso.date().optional() }),
    run: getProgress
  }],
  ['search_faqs', {
    description: "Search current program policies by topic or question. Only use returned answers. If results are empty, ask for clarification or offer escalation.",
    schema: z.strictObject({ query: text }),
    run: searchFaqs
  }],
  ['reschedule_session', {
    description: "Move a confirmed scheduled session by exact ID and ISO timestamp with Z or offset. Allow 12 hours notice on both times, three moves per student per month, no overlaps or winter break. Ask for another slot if unavailable.",
    schema: z.strictObject({ session_id: z.string().min(1), new_datetime: z.iso.datetime({ offset: true }) }),
    run: rescheduleSession
  }],
  ['escalate_to_coach', {
    description: "Create a task for the assigned coach when human help is requested. Supply a short reason and factual summary. No message is sent.",
    schema: z.strictObject({ student_id, reason: text, summary: text }),
    run: escalateToCoach
  }],
  ['log_feedback', {
    description: "Record feedback or a complaint for one student. Pass their actual comments in text. Returns a receipt only and does not notify the coach.",
    schema: z.strictObject({ student_id, text }),
    run: logFeedback
  }],
])

export function catalog() {
  return Array.from(registry, ([name, tool]) => ({
    name, description: tool.description, parameters: z.toJSONSchema(tool.schema, { io: 'input' })
  }))
}
