import { it } from 'node:test'
import assert from 'node:assert/strict'
import { call, sample, fixture } from './helpers.js'

sample('escalate_to_coach')

it('routes siblings independently and refuses overrides or empty summaries', async t => {
  const { app } = fixture(t)
  const args = { student_id: 'ST005', reason: 'support', summary: 'Please call' }
  for (const edit of [{ coach_id: 'C03' }, { summary: ' ' }, { student_id: 'ST001' }]) {
    assert.equal((await call('escalate_to_coach', 'P004', { ...args, ...edit }, app)).ok, false)
  }
  const first = await call('escalate_to_coach', 'P004', args, app)
  const second = await call('escalate_to_coach', 'P004', { ...args, student_id: 'ST006' }, app)
  assert.equal(first.data.task.coach_id, 'C01')
  assert.equal(second.data.task.coach_id, 'C02')
  assert.notEqual(first.data.task.task_id, second.data.task.task_id)
  assert.equal(app.locals.state.actions.length, 2)
})
