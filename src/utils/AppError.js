export class AppError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code
  }
}

export function invalid(message) {
  throw new AppError('invalid_request', message)
}
