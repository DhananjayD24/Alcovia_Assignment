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
