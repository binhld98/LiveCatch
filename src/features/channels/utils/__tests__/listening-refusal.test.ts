import { getListeningRefusal } from '@/features/channels/utils/listening-refusal.ts'
import type { PlanUsage } from '@/types/api.ts'

const roomLeft: PlanUsage = {
  plan: 'pro',
  isEnded: false,
  listenerLimit: 6,
  listenersUsed: 5,
  hoursUsed: 199,
  hoursTotal: 200,
}
const noListeners = { listenersUsed: 6 }
const noHours = { hoursUsed: 200 }

describe('getListeningRefusal', () => {
  it('allows listening while the plan has room', () => {
    expect(getListeningRefusal(roomLeft)).toBeNull()
  })

  it('names the listener limit once every listener is used', () => {
    expect(getListeningRefusal({ ...roomLeft, ...noListeners })).toBe('listenerLimit')
  })

  it('puts hours before the listener limit', () => {
    expect(getListeningRefusal({ ...roomLeft, ...noListeners, ...noHours })).toBe('noHoursLeft')
  })

  it('puts an ended plan before hours and the listener limit', () => {
    const ended = { ...roomLeft, ...noListeners, ...noHours, isEnded: true }
    expect(getListeningRefusal(ended)).toBe('planEnded')
    expect(getListeningRefusal({ ...ended, plan: 'trial' })).toBe('trialEnded')
  })
})
