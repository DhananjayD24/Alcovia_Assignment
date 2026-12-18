import { it } from 'node:test'
import assert from 'node:assert/strict'
import { call, sample } from './helpers.js'

sample('get_roadmap')

it('distinguishes missing data, conflicting status and unauthorized access', async () => {
  for (const [caller, student_id, code] of [
    ['P015', 'ST015', 'not_found'], ['C01', 'ST002', 'needs_clarification'],
    ['ST003', 'ST015', 'forbidden'], ['P004', 'ST002', 'forbidden']
  ]) {
    assert.equal((await call('get_roadmap', caller, { student_id })).error.code, code)
  }
})
