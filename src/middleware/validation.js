import { envelope } from '../schemas/tools.schema.js'
import { authorize } from './authorization.js'
import { registry } from '../tools/toolRegistry.js'
import { AppError, invalid } from '../utils/AppError.js'

export function validate(req, res, next) {
  const tool = registry.get(req.params.name)
  if (!tool) throw new AppError('not_found', 'Unknown tool. Check GET /tools.')
  const input = envelope.safeParse(req.body)
  if (!input.success) invalid('Provide caller_id, role and an args object.')
  const { role, caller_id, args } = input.data
  const state = req.app.locals.state
  const access = authorize(state, role, caller_id)
  if (Object.hasOwn(req.body.args, '__proto__')) invalid('Unexpected argument.')
  const parsed = tool.schema.safeParse(args)
  if (!parsed.success) invalid('Check required arguments and formats in GET /tools.')
  const student = parsed.data.student_id && access.requireStudent(parsed.data.student_id)
  req.call = { state, role, caller_id, args: parsed.data, student, ...access }
  req.tool = tool
  next()
}
