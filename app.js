import express from 'express'

export function createApp() {
  const app = express()
  app.disable('x-powered-by')
  app.use(express.json({ limit: '32kb' }))
  app.use((req, res) => res.json({
    ok: false, error: { code: 'not_found', message: 'Unknown endpoint.' }
  }))
  return app
}
