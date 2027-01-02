const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

type LastChecked = {
  count: number
  unit: 'minute' | 'hour' | 'day'
}

/** Null means under a minute ago. */
export function lastChecked(lastCheckedAt: string, now: number): LastChecked | null {
  const elapsed = now - Date.parse(lastCheckedAt)
  if (elapsed < MINUTE) return null
  if (elapsed < HOUR) return { count: Math.floor(elapsed / MINUTE), unit: 'minute' }
  if (elapsed < DAY) return { count: Math.floor(elapsed / HOUR), unit: 'hour' }
  return { count: Math.floor(elapsed / DAY), unit: 'day' }
}
