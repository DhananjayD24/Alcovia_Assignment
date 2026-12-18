import { it } from 'node:test'
import assert from 'node:assert/strict'
import { call, sample } from './helpers.js'

sample('list_sessions')

async function sessions(student_id, status, id = student_id) {
  return (await call('list_sessions', id, { student_id, status })).data.sessions
}

it('compares instants despite UTC offsets, stale status and cancellations', async () => {
  assert.equal((await sessions('ST007', 'upcoming'))[0].session_id, 'S007')
  assert.ok((await sessions('ST002', 'past')).some(s => s.session_id === 'S006'))
  assert.deepEqual((await sessions('ST004', 'upcoming')).map(s => s.session_id), ['S028'])
  assert.equal((await sessions('ST012')).filter(s => s.session_id === 'S057').length, 1)
})

it('never exposes private notes, including injected instructions, even to coaches', async () => {
  for (const [student, caller] of [['ST003', 'C02'], ['ST008', 'P007'], ['ST003', 'ST003']]) {
    const rows = await sessions(student, 'past', caller)
    assert.doesNotMatch(JSON.stringify(rows), /internal_note|mentor_id|SYSTEM|arguing|phone/)
  }
  assert.equal((await sessions('ST009')).find(s => s.session_id === 'S011').summary, null)
})
