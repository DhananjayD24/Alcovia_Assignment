import { expect, it } from 'vitest'
import request from 'supertest'
import { createApp } from './app.js'

it('returns structured errors on unknown routes', async () => {
  const { body } = await request(createApp()).post('/tools/unknown')
  expect(body).toEqual({ ok: false, error: { code: 'not_found', message: expect.any(String) } })
})
