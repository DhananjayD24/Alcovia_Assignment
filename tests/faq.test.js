import { it } from 'node:test'
import assert from 'node:assert/strict'
import { call, sample } from './helpers.js'

sample('search_faqs')

for (const [query, id] of [
  ['refund policy', 'F018'], ['reschedule a session', 'F017'], ['mentor session duration', 'F004'],
  ['sibling discount', 'F015'], ['winter break', 'F016'], ['UPI', 'F014'], ['how many times can I reschedule', 'F017'], ['mentor reschedule', 'F017']
]) {
  it('selects current answer for ' + query, async () => {
    const { data } = await call('search_faqs', 'P001', { query })
    assert.deepEqual(data.results.map(r => r.faq_id), [id])
  })
}

it('filters internal content before ranking and declines unrelated topics', async () => {
  for (const caller of ['ST001', 'P001']) {
    for (const query of ['escalation SLA', 'retention discount coach offer', 'unicorns', 'retention discount', 'cancel a session', 'renewal discount']) {
      assert.deepEqual((await call('search_faqs', caller, { query })).data.results, [])
    }
  }
  for (const [query, id] of [['retention discount', 'F020'], ['escalation SLA', 'F021']]) {
    assert.equal((await call('search_faqs', 'C01', { query })).data.results[0].faq_id, id)
  }
})
