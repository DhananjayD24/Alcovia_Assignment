import { randomUUID } from 'node:crypto'
import { record } from '../utils/actionLogger.js'
import { AppError } from '../utils/AppError.js'

export function escalateToCoach(call) {
  const { state, student, args } = call
  const { student_id, coach_id } = student
  const coach = state.coaches.find(c => c.coach_id === coach_id && c.student_ids.includes(student_id))
  if (!coach) throw new AppError('needs_clarification', 'Verify coach assignment first.')
  const task = {
    task_id: 'T-' + randomUUID(),
    student_id, coach_id, reason: args.reason
  }
  record(call, 'escalate_to_coach', task)
  return { task }
}

export function logFeedback(call) {
  const feedback = {
    feedback_id: 'FB-' + randomUUID(),
    student_id: call.student.student_id
  }
  record(call, 'log_feedback', feedback)
  return { feedback }
}
