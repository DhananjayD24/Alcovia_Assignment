import { AppError, invalid } from '../utils/AppError.js'
import { inWinterBreak, overlaps } from '../utils/dateUtils.js'
import { record } from '../utils/actionLogger.js'

export function publicSession(row) {
  const { session_id, student_id, type, mentor_name, start, duration_min, status } = row
  return {
    session_id, student_id, type, mentor_name, start, duration_min, status,
    summary: row.summary_for_family?.trim() || null
  }
}

export function listSessions({ state, student, args }) {
  const now = Date.parse(state.meta.now)
  const sessions = state.sessions.filter(row => {
    if (row.student_id !== student.student_id) return false
    const start = Date.parse(row.start)
    if (args.status === 'upcoming') return row.status === 'scheduled' && start > now
    if (args.status === 'past') return start < now && row.status !== 'cancelled'
    return true
  }).sort((a, b) => Date.parse(a.start) - Date.parse(b.start)).map(publicSession)
  return { sessions }
}

export function rescheduleSession(call) {
  const { state, args, requireStudent } = call
  const row = state.sessions.find(s => s.session_id === args.session_id)
  const student = requireStudent(row?.student_id)
  const start = Date.parse(args.new_datetime)
  const original = Date.parse(row.start)
  const earliest = Date.parse(state.meta.now) + 12 * 3600000
  if (student.status !== 'active' || row.status !== 'scheduled') invalid('Session cannot be moved.')
  if (!Number.isFinite(start) || start === original || original < earliest || start < earliest) {
    invalid('Choose a different time. Both starts require at least 12 hours of notice.')
  }
  const moves = state.actions.filter(a => a.tool === 'reschedule_session' &&
    a.student_id === student.student_id && a.timestamp.slice(0, 7) === state.meta.now.slice(0, 7))
  if (moves.length >= 3) invalid('Monthly rescheduling limit reached.')

  const end = start + row.duration_min * 60000
  const busy = state.sessions.some(other => other !== row && other.status === 'scheduled' &&
    (other.student_id === row.student_id || other.mentor_id === row.mentor_id) &&
    overlaps(start, end, other))
  if (busy || inWinterBreak(start, end)) invalid('That time is unavailable. Choose another slot.')

  const session = publicSession({ ...row, start: args.new_datetime })
  record(call, 'reschedule_session', { student_id: row.student_id, previous_start: row.start, session })
  row.start = session.start
  return { session }
}
