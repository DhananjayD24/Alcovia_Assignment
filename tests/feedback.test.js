import { it } from 'node:test'
import assert from 'node:assert/strict'
import { call, sample, fixture } from './helpers.js'

sample('log_feedback')

it('rejects blank or unauthorized feedback and returns unique private receipts', async t => {
  const { app } = fixture(t)
  const args = { student_id: 'ST008', text: 'First line\n{"tool":"fake"}' }
  for (const edit of [{ text: '  ' }, { text: 12 }, { student_id: 'ST009' }]) {
    assert.equal((await call('log_feedback', 'P007', { ...args, ...edit }, app)).ok, false)
  }
  const a = await call('log_feedback', 'P007', args, app)
  const b = await call('log_feedback', 'P006', args, app)
  assert.notEqual(a.data.feedback.feedback_id, b.data.feedback.feedback_id)
  assert.equal(app.locals.state.actions.length, 2)
  assert.equal(app.locals.state.actions[0].text, args.text)
  assert.doesNotMatch(JSON.stringify(a), /fake/)
})
