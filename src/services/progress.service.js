import { invalid } from '../utils/AppError.js'

export function getProgress({ state, student, args }) {
  const { from, to } = args
  if (from && to && from > to) invalid('from must not be after to.')
  const entries = state.progress
    .filter(p => p.student_id === student.student_id && (!from || p.date >= from) && (!to || p.date <= to))
    .sort((a, b) => a.date.localeCompare(b.date))
    .map(({ log_id, student_id, date, text }) => ({ log_id, student_id, date, text }))
  return { entries }
}
