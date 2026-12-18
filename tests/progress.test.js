import { it } from 'node:test'
import assert from 'node:assert/strict'
import { call, sample } from './helpers.js'

sample('get_progress')

for (const [student_id, date, id] of [
  ['ST002', '2026-12-17', 'L006'], ['ST006', '2026-12-07', 'L023'],
  ['ST011', '2026-11-09', 'L042'], ['ST003', '2026-11-02', 'L010']
]) {
  it('includes normalized ' + id + ' on both boundaries', async () => {
    const result = await call('get_progress', student_id, { student_id, from: date, to: date })
    assert.deepEqual(result.data.entries.map(e => [e.log_id, e.student_id, e.date]), [[id, student_id, date]])
  })
}

it('rejects invalid calendar dates and reversed periods', async () => {
  for (const range of [{ from: '2026-02-29' }, { to: '09/11/2026' }, { from: '2026-12-10', to: '2026-12-09' }]) {
    const result = await call('get_progress', 'P004', { student_id: 'ST006', ...range })
    assert.equal(result.error.code, 'invalid_request')
  }
})
