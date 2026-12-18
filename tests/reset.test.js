import { it } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createState } from '../src/repositories/data.repository.js'

it('normalizes copies and resets memory and the private log', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'alcovia-'))
  t.after(() => rmSync(dir, { recursive: true }))
  const log = join(dir, 'test.jsonl')
  const state = createState(log)
  assert.equal(state.sessions.length, 68)
  assert.equal(state.progress[9].student_id, 'ST003')
  assert.equal(state.progress[22].date, '2026-12-07')
  state.record({ text: 'one\ntwo' })
  assert.deepEqual(JSON.parse(readFileSync(log)), { timestamp: state.meta.now, text: 'one\ntwo' })
  state.sessions.pop()
  state.reset()
  assert.equal(state.sessions.length, 68)
  assert.deepEqual(state.actions, [])
  assert.equal(readFileSync(log, 'utf8'), '')
})
