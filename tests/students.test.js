import { it } from 'node:test'
import assert from 'node:assert/strict'
import { call, sample } from './helpers.js'

sample('list_students')

it('matches both Aaravs only in scope and trims stored whitespace', async () => {
  const result = await call('list_students', 'C02', { name: '  AaRaV ' })
  assert.deepEqual(result.data.students.map(s => s.name), ['Aarav Mehta', 'aarav khanna'])
  assert.deepEqual((await call('list_students', 'C01', { name: 'aarav' })).data.students, [])
})

it('supports siblings, both guardians and paused students', async () => {
  for (const id of ['P006', 'P007']) {
    assert.equal((await call('list_students', id)).data.students[0].student_id, 'ST008')
  }
  assert.equal((await call('list_students', 'P004')).data.students.length, 2)
  assert.equal((await call('list_students', 'ST013')).data.students[0].status, 'paused')
})
