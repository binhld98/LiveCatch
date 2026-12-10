import { checkedAgo } from '@/features/channels/utils/last-checked.ts'

const now = Date.parse('2026-12-09T12:00:00.000Z')

function ago(milliseconds: number) {
  return new Date(now - milliseconds).toISOString()
}

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

describe('checkedAgo', () => {
  it.each([
    [0, 'Checked just now'],
    [59 * SECOND, 'Checked just now'],
    [MINUTE, 'Checked 1 min ago'],
    [59 * MINUTE + 59 * SECOND, 'Checked 59 min ago'],
    [HOUR, 'Checked 1 hr ago'],
    [23 * HOUR + 59 * MINUTE, 'Checked 23 hr ago'],
    [DAY, 'Checked 1 day ago'],
    [2 * DAY, 'Checked 2 days ago'],
  ])('%i ms ago → %s', (elapsed, expected) => {
    expect(checkedAgo(ago(elapsed), now)).toBe(expected)
  })

  it('counts a time in the future as now', () => {
    expect(checkedAgo(ago(-5 * MINUTE), now)).toBe('Checked just now')
  })
})
