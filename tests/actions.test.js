import { it } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import request from 'supertest'
import { call, examples, fixture } from './helpers.js'

it('logs exactly three actions, restores the original schedule and clears the file', async t => {
  const { app, log } = fixture(t)
  for (const { tool, request: input } of examples.slice(5)) {
    const { body } = await request(app).post('/tools/' + tool).send(input)
    assert.equal(body.ok, true)
  }
  const rows = readFileSync(log, 'utf8').trim().split('\n').map(line => JSON.parse(line))
  assert.deepEqual(rows.map(r => r.tool), examples.slice(5).map(e => e.tool))
  assert.equal(rows[1].summary, examples[6].request.args.summary)
  assert.equal(rows[2].text, examples[7].request.args.text)
  const start = async () => {
    const result = await call('list_sessions', 'ST014', { student_id: 'ST014' }, app)
    return result.data.sessions.find(s => s.session_id === 'S005').start
  }
  assert.equal(await start(), rows[0].new_datetime)
  await request(app).post('/reset').expect(200)
  assert.equal(await start(), '2026-12-29T16:30:00+05:30')
  assert.equal(readFileSync(log, 'utf8'), '')
  assert.equal(app.locals.state.actions.length, 0)
})

it('refuses cross-family access consistently for every student resource', async t => {
  const { app } = fixture(t)
  for (const { tool, request: input } of examples) {
    if (!input.args.student_id && !input.args.session_id) continue
    for (const caller of ['P015', 'ST015']) {
      const result = await call(tool, caller, input.args, app)
      assert.equal(result.error.code, 'forbidden')
      assert.equal(result.data, undefined)
    }
  }
  assert.equal(app.locals.state.actions.length, 0)
})

it('does not move a session when logging fails', async t => {
  const { app } = fixture(t)
  app.locals.state.record = () => { throw new Error('private path') }
  const result = await call('reschedule_session', 'P014', examples[5].request.args, app)
  assert.equal(result.ok, false)
  assert.doesNotMatch(JSON.stringify(result), /private path/)
  assert.equal(app.locals.state.sessions.find(s => s.session_id === 'S005').start, '2026-12-29T16:30:00+05:30')
})
