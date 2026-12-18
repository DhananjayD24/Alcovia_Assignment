import express from 'express'
import { createState } from './repositories/data.repository.js'
import { routes } from './routes/tools.routes.js'
import { errorHandler } from './middleware/errorHandler.js'

export function createApp(log) {
  const app = express()
  app.disable('x-powered-by')
  app.locals.state = createState(log)
  app.use(express.json({ limit: '32kb' }))
  app.use(routes)
  app.use(errorHandler)
  return app
}
