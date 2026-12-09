import type { Channel, PlanUsage } from '@/types/api.ts'

// Fixed values, so a failing test shows the same data on every run.

export function buildChannel(overrides: Partial<Channel> & Pick<Channel, 'id' | 'name'>): Channel {
  return {
    platform: 'tiktok',
    username: overrides.id,
    avatarUrl: null,
    profileUrl: `https://www.tiktok.com/@${overrides.id}`,
    status: 'stopped',
    liveStatus: null,
    lastCheckedAt: null,
    broadcastTitle: null,
    stopReason: null,
    addedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  }
}

export function buildPlanUsage(overrides: Partial<PlanUsage> = {}): PlanUsage {
  return {
    plan: 'pro',
    isEnded: false,
    listenerLimit: 6,
    listenersUsed: 0,
    hoursUsed: 0,
    hoursTotal: 200,
    ...overrides,
  }
}
