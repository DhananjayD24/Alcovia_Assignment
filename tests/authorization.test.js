import { it } from 'node:test'
import assert from 'node:assert/strict'
import { createState } from '../src/repositories/data.repository.js'
import { authorize } from '../src/middleware/authorization.js'

const state = createState()
for (const [role, id, target] of [
  ['teen', 'ST005', 'ST006'], ['parent', 'P004', 'ST008'],
  ['coach', 'C01', 'ST006'], ['coach', 'P004', 'ST005'], ['teen', 'unknown', 'ST001']
]) {
  it('denies ' + role + ' ' + id + ' access to ' + target, () => {
    assert.throws(() => authorize(state, role, id).requireStudent(target), { code: 'forbidden' })
  })
}

it('requires reciprocal links', () => {
  const copy = createState()
  copy.parents[0].student_ids.push('ST002')
  assert.equal(authorize(copy, 'parent', 'P001').visible.length, 1)
})
