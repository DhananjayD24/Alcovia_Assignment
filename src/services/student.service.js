export function listStudents({ visible, args }) {
  const name = args.name?.toLowerCase() ?? ''
  const students = visible.filter(s => s.name.toLowerCase().includes(name))
    .map(({ student_id, name, grade, coach_id, status }) => ({
      student_id, name, grade, coach_id, status
    }))
  return { students }
}
