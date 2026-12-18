import { AppError } from '../utils/AppError.js'

function deny() {
  throw new AppError('forbidden', 'Access denied. Do not retry with another identity.')
}

export function authorize(state, role, id) {
  const { students, parents, coaches } = state
  const caller = {
    teen: students.find(s => s.student_id === id),
    parent: parents.find(p => p.parent_id === id),
    coach: coaches.find(c => c.coach_id === id)
  }[role]
  if (!caller) deny()

  const visible = students.filter(s => {
    if (role === 'teen') return s === caller
    if (!caller.student_ids.includes(s.student_id)) return false
    return role === 'coach' ? s.coach_id === id : s.parent_ids.includes(id)
  })
  function requireStudent(studentId) {
    return visible.find(s => s.student_id === studentId) ?? deny()
  }
  return { visible, requireStudent }
}
