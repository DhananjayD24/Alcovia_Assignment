import { it } from 'node:test'
import assert from 'node:assert/strict'
import request from 'supertest'
import { createApp } from '../src/app.js'

it('returns structured errors on unknown routes', async () => {
  const { body } = await request(createApp()).post('/tools/unknown')
  assert.equal(body.ok, false)
  assert.equal(body.error.code, 'not_found')
})

it('publishes all eight strict argument schemas', async () => {
  const { body } = await request(createApp()).get('/tools').expect(200)
  assert.equal(new Set(body.map(tool => tool.name)).size, 8)
  for (const tool of body) {
    assert.ok(tool.description.length > 30)
    assert.equal(tool.parameters.type, 'object')
    assert.equal(tool.parameters.additionalProperties, false)
  }
  assert.deepEqual(body.find(t => t.name === 'get_progress').parameters.required, ['student_id'])
})

it('rejects malformed input without echoing values or exposing internals', async () => {
  const app = createApp()
  const valid = { caller_id: 'ST001', role: 'teen', args: {} }
  for (const input of ['{', null, [], { ...valid, args: [] }, { ...valid, role: 'admin' },
    { ...valid, caller_id: 'C01' }, { ...valid, secret: 'private' },
    { ...valid, args: { ['__proto__']: { role: 'coach' } } }]) {
    const { body } = await request(app).post('/tools/list_students').type('json').send(input)
    assert.equal(body.ok, false)
    assert.doesNotMatch(JSON.stringify(body), /private|stack|TypeError/)
  }
  for (const key of ['constructor', 'toString', '__proto__']) {
    const { body } = await request(app).post('/tools/' + key).send(valid)
    assert.equal(body.error.code, 'not_found')
  }
})
