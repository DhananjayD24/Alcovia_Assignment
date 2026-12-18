import { AppError } from '../utils/AppError.js'

export function getRoadmap({ state, student }) {
  const id = student.student_id
  const roadmap = state.roadmaps.find(r => r.student_id === id)
  if (!roadmap) throw new AppError('not_found', 'No roadmap recorded yet.')

  // Only flag explicit newer contradictions, never infer completion from free text.
  const recent = state.progress.filter(p => p.student_id === id && p.date > roadmap.updated_at)
  for (const goal of roadmap.goals) {
    for (const milestone of goal.milestones) {
      const pending = recent.some(p => p.text.includes("'" + milestone.title + "' is still pending"))
      if (milestone.status === 'done' && pending) {
        throw new AppError('needs_clarification', 'A later update disputes completion of ' +
          milestone.title + '. Confirm with the coach.')
      }
    }
  }
  return roadmap
}
