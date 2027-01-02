import { lastChecked } from '@/features/channels/utils/last-checked.ts'

const now = Date.parse('2026-12-09T12:00:00.000Z')

function ago(milliseconds: number) {
  return new Date(now - milliseconds).toISOString()
}

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

describe('lastChecked', () => {
  it.each([
    [0, null],
    [59 * SECOND, null],
    [MINUTE, { count: 1, unit: 'minute' }],
    [59 * MINUTE + 59 * SECOND, { count: 59, unit: 'minute' }],
    [HOUR, { count: 1, unit: 'hour' }],
    [23 * HOUR + 59 * MINUTE, { count: 23, unit: 'hour' }],
    [DAY, { count: 1, unit: 'day' }],
    [2 * DAY, { count: 2, unit: 'day' }],
  ])('%i ms ago → %o', (elapsed, expected) => {
    expect(lastChecked(ago(elapsed), now)).toEqual(expected)
  })

  it('counts a time in the future as now', () => {
    expect(lastChecked(ago(-5 * MINUTE), now)).toBeNull()
  })
})
