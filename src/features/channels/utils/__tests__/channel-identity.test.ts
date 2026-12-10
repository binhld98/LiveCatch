import { accountName, channelInitials } from '@/features/channels/utils/channel-identity.ts'
import type { Channel } from '@/types/api.ts'

function channel(overrides: Partial<Channel>): Channel {
  return {
    id: 'channel-1',
    platform: 'tiktok',
    name: 'Jane Doe',
    username: 'janedoe',
    avatarUrl: null,
    profileUrl: 'https://www.tiktok.com/@janedoe',
    status: 'stopped',
    liveStatus: null,
    lastCheckedAt: null,
    broadcastTitle: null,
    stopReason: null,
    addedAt: '2026-12-01T00:00:00.000Z',
    ...overrides,
  }
}

describe('accountName', () => {
  it('prefixes a TikTok username with @', () => {
    expect(accountName(channel({ platform: 'tiktok', username: 'janedoe' }))).toBe('@janedoe')
  })

  it('shows a Douyin ID as it is', () => {
    expect(accountName(channel({ platform: 'douyin', username: 'dy12345' }))).toBe('dy12345')
  })

  it.each(['tiktok', 'douyin'] as const)('is null when %s returned no username', (platform) => {
    expect(accountName(channel({ platform, username: null }))).toBeNull()
  })
})

describe('channelInitials', () => {
  it('takes the first letter of the first two words, in capitals', () => {
    expect(channelInitials('jane doe smith')).toBe('JD')
  })

  it('takes one letter from a one-word name', () => {
    expect(channelInitials('Jane')).toBe('J')
  })

  it('takes one character from a Chinese name', () => {
    expect(channelInitials('李子柒')).toBe('李')
  })

  it('ignores extra whitespace', () => {
    expect(channelInitials('  Jane   Doe  ')).toBe('JD')
  })

  it('keeps an emoji whole', () => {
    expect(channelInitials('🎮 Gamer')).toBe('🎮G')
  })

  it('is empty for a blank name', () => {
    expect(channelInitials('   ')).toBe('')
  })
})
