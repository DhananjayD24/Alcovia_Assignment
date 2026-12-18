import { it } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import request from 'supertest'
import { createApp } from '../src/app.js'

export const examples = JSON.parse(readFileSync(new URL('../data/sample_calls.json', import.meta.url)))

export function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'tools-'))
  t.after(() => rmSync(dir, { recursive: true }))
  const log = join(dir, 'actions.jsonl')
  return { app: createApp(log), log }
}

export async function call(tool, caller_id, args = {}, app = createApp()) {
  const role = { S: 'teen', P: 'parent', C: 'coach' }[caller_id[0]]
  return (await request(app).post('/tools/' + tool).send({ role, caller_id, args })).body
}

export function sample(name) {
  it('matches sample ' + name, async t => {
    const example = examples.find(e => e.tool === name)
    const { app } = fixture(t)
    const { body } = await request(app).post('/tools/' + name).send(example.request)
    const expected = structuredClone(example.response)
    // The contract allows any unique string for generated receipt IDs.
    for (const [key, field] of [['task', 'task_id'], ['feedback', 'feedback_id']]) {
      if (!expected.data[key]) continue
      const id = body.data[key][field]
      assert.equal(typeof id, 'string')
      assert.ok(id.length)
      expected.data[key][field] = id
    }
    assert.deepEqual(body, expected)
  })
}
