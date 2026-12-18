import { AppError } from '../utils/AppError.js'

export function errorHandler(error, req, res, next) {
  if (error instanceof AppError) {
    return res.json({ ok: false, error: { code: error.code, message: error.message } })
  }
  const malformed = error.status >= 400 && error.status < 500
  res.status(malformed ? 400 : 500).json({
    ok: false,
    error: { code: 'invalid_request', message: malformed ? 'Check request encoding and size.' : 'Operation failed.' }
  })
}
