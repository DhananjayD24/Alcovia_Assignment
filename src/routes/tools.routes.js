import { Router } from 'express'
import { list, invoke, reset } from '../controllers/tools.controller.js'
import { validate } from '../middleware/validation.js'

export const routes = Router()
routes.get('/tools', list)
routes.post('/tools/:name', validate, invoke)
routes.post('/reset', reset)
routes.use((req, res) => res.json({
  ok: false, error: { code: 'not_found', message: 'Unknown endpoint.' }
}))
