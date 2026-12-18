import { record } from '../utils/actionLogger.js'
import { AppError } from '../utils/AppError.js'

function nextId(state, tool, prefix) {
  const number = state.actions.filter(a => a.tool === tool).length + 1
  return prefix + '-' + String(number).padStart(4, '0')
}

export function escalateToCoach(call) {
  const { state, student, args } = call
  const { student_id, coach_id } = student
  const coach = state.coaches.find(c => c.coach_id === coach_id && c.student_ids.includes(student_id))
  if (!coach) throw new AppError('needs_clarification', 'Verify coach assignment first.')
  const task = {
    task_id: nextId(state, 'escalate_to_coach', 'T'),
    student_id, coach_id, reason: args.reason
  }
  record(call, 'escalate_to_coach', task)
  return { task }
}

export function logFeedback(call) {
  const feedback = {
    feedback_id: nextId(call.state, 'log_feedback', 'FB'),
    student_id: call.student.student_id
  }
  record(call, 'log_feedback', feedback)
  return { feedback }
}
