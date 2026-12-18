import { catalog } from '../tools/toolRegistry.js'

export function list(req, res) {
  res.json(catalog())
}

export function invoke(req, res) {
  res.json({ ok: true, data: req.tool.run(req.call) })
}

export function reset(req, res) {
  req.app.locals.state.reset()
  res.json({ ok: true, data: {} })
}
