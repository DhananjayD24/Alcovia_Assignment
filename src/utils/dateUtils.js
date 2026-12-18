export function overlaps(start, end, other) {
  const otherStart = Date.parse(other.start)
  return start < otherStart + other.duration_min * 60000 && end > otherStart
}

// F016 closes Dec 30 through Jan 3 inclusive in India, even for UTC requests.
export function inWinterBreak(start, end) {
  const localDay = time => new Date(time + 330 * 60000).toISOString().slice(5, 10)
  return [localDay(start), localDay(end - 1)].some(day => day >= '12-30' || day <= '01-03')
}
