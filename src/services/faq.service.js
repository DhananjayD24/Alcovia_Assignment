const aliases = new Map([
  ['move', 'reschedule'], ['postpone', 'reschedule'], ['rescheduling', 'reschedule'],
  ['duration', 'long'], ['length', 'long'], ['switch', 'change'], ['missed', 'misses'],
  ['monthly', 'month'], ['rescheduled', 'reschedule'], ['refunds', 'refund'],
  ['pause', 'paused'], ['program', 'programme'], ['holidays', 'break'],
  ['privacy', 'protected'], ['reports', 'report'], ['tracking', 'tracked']
])
const common = new Set('a an the is do does it i my me our we to can what when where how who are for in of on about if get tell you have there and with at your many times much please need needed limit'.split(' '))

function words(text) {
  const tokens = text.toLowerCase().match(/[a-z0-9]+/g) ?? []
  return new Set(tokens.filter(t => !common.has(t)).map(t => {
    if (aliases.has(t)) return aliases.get(t)
    return t.endsWith('s') && !t.endsWith('ss') && !t.endsWith('es') ? t.slice(0, -1) : t
  }))
}

export function searchFaqs({ state, role, args }) {
  const latest = new Map()
  for (const faq of state.faqs) {
    if (faq.audience !== 'all' && !(role === 'coach' && faq.audience === 'internal')) continue
    const previous = latest.get(faq.question)
    if (!previous || previous.updated_at < faq.updated_at) latest.set(faq.question, faq)
  }
  const query = [...words(args.query)]
  // Generic nouns alone are weak evidence in a more specific question.
  const generic = new Set(['session', 'mentor', 'coach', 'student', 'programme', 'policy', 'discount'])
  const topics = query.filter(t => !generic.has(t))
  const matches = []
  for (const faq of latest.values()) {
    const question = words(faq.question)
    const answer = words(faq.answer)
    const hits = query.filter(t => question.has(t)).length
    const supporting = query.filter(t => !question.has(t) && answer.has(t)).length
    // Require a topic match, not merely an incidental word from an answer.
    if (topics.length && !topics.some(t => question.has(t) || answer.has(t))) continue
    if (hits + supporting < Math.ceil(query.length / 2) || (!hits && !supporting)) continue
    if (!hits && query.length > 1 && supporting !== query.length) continue
    matches.push({ faq, score: hits * 3 + supporting + topics.filter(t => question.has(t)).length * 2 })
  }
  matches.sort((a, b) => b.score - a.score)
  const results = matches.filter(m => m.score === matches[0].score)
    .map(({ faq: { faq_id, question, answer, updated_at } }) => ({ faq_id, question, answer, updated_at }))
  return { results }
}
