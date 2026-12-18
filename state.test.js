import { it, expect } from 'vitest'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createState } from './state.js'

it('normalizes copies and resets memory and the private log', ({ onTestFinished }) => {
  const dir = mkdtempSync(join(tmpdir(), 'alcovia-'))
  onTestFinished(() => rmSync(dir, { recursive: true }))
  const log = join(dir, 'test.jsonl')
  const state = createState(log)
  expect(state.sessions).toHaveLength(68)
  expect(state.progress[9].student_id).toBe('ST003')
  expect(state.progress[22].date).toBe('2026-12-07')
  state.record({ text: 'one\ntwo' })
  expect(JSON.parse(readFileSync(log))).toEqual({ timestamp: state.meta.now, text: 'one\ntwo' })
  state.sessions.pop()
  state.reset()
  expect(state.sessions).toHaveLength(68)
  expect(state.actions).toEqual([])
  expect(readFileSync(log, 'utf8')).toBe('')
})
