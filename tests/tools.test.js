import { it } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import { createApp } from '../src/app.js'

it('returns structured errors on unknown routes', async () => {
  const { body } = await request(createApp()).post('/tools/unknown')
  assert.equal(body.ok, false)
  assert.equal(body.error.code, 'not_found')
})
