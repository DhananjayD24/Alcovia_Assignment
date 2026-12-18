import { it } from 'node:test'
import assert from 'node:assert/strict'
import { call, sample, fixture } from './helpers.js'

sample('reschedule_session')

const move = (app, id, session_id, new_datetime = '2026-12-28T17:30:00+05:30') =>
  call('reschedule_session', id, { session_id, new_datetime }, app)

it('blocks unauthorized, elapsed, cancelled, short notice and conflicting moves', async t => {
  const { app } = fixture(t)
  for (const [id, session, time, code = 'invalid_request'] of [
    ['P001', 'S005', undefined, 'forbidden'], ['C01', 'S005', undefined, 'forbidden'],
    ['P014', 'S999', undefined, 'forbidden'], ['P002', 'S006'], ['P005', 'S009'],
    ['ST007', 'S007'], ['ST003', 'S010'], ['ST014', 'S005', '2026-12-21T21:59:00+05:30'],
    ['P004', 'S003', '2026-12-24T17:35:00+05:30'],
    ['P001', 'S001', '2026-12-26T10:15:01Z'],
    ['P001', 'S001', '2026-12-29T18:29:00Z'],
    ['P001', 'S001', '2027-01-03T18:29:00Z'],
    ['P001', 'S001', '2026-12-22T12:30:00Z'],
    ['P001', 'S001', '2026-12-23T18:00:00']
  ]) assert.equal((await move(app, id, session, time)).error.code, code, session)
  assert.deepEqual(app.locals.state.actions, [])
})

it('shares monthly limits across callers and accepts adjacent appointments', async t => {
  const { app } = fixture(t)
  for (const day of [26, 24, 28]) {
    assert.ok((await move(app, 'P001', 'S001', '2026-12-' + day + 'T16:45:00+05:30')).ok)
  }
  assert.equal((await move(app, 'ST001', 'S016')).error.code, 'invalid_request')
  const { data } = await call('list_sessions', 'C01', { student_id: 'ST001', status: 'upcoming' }, app)
  assert.equal(data.sessions[0].start, '2026-12-28T16:45:00+05:30')
  assert.equal(app.locals.state.actions.length, 3)
})
