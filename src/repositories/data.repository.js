import { readFileSync, appendFileSync, writeFileSync } from 'node:fs'

function read(name) {
  return JSON.parse(readFileSync(new URL('../../data/' + name + '.json', import.meta.url), 'utf8'))
}

function load() {
  const students = read('students')
  for (const student of students) student.name = student.name.trim()
  const progress = read('progress_logs')
  for (const entry of progress) {
    entry.student_id = entry.student_id.toUpperCase()
    entry.date = entry.date.replace(/^(\d\d)\/(\d\d)\/(\d{4})$/, '$3-$2-$1')
  }
  const sessions = new Map()
  for (const row of read('sessions')) {
    const previous = sessions.get(row.session_id)
    if (previous && JSON.stringify(previous) !== JSON.stringify(row)) {
      throw new Error('Conflicting session records')
    }
    sessions.set(row.session_id, row)
  }
  return {
    students, progress, sessions: [...sessions.values()], meta: read('meta'),
    coaches: read('coaches'), parents: read('parents'), roadmaps: read('roadmaps'),
    faqs: read('faqs'), actions: []
  }
}

export function createState(log = new URL('../../actions_log.jsonl', import.meta.url)) {
  const state = load()
  state.record = action => {
    const entry = { timestamp: state.meta.now, ...action }
    appendFileSync(log, JSON.stringify(entry) + '\n', { mode: 0o600 })
    state.actions.push(entry)
  }
  state.reset = () => {
    const fresh = load()
    writeFileSync(log, '', { mode: 0o600 })
    Object.assign(state, fresh)
  }
  return state
}
