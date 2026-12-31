import type { Platform } from '@/types/api.ts'

export const platformNames: Record<Platform, string> = {
  tiktok: 'TikTok',
  douyin: 'Douyin',
}

type ChannelAccount = {
  platform: Platform
  username: string | null
}

export function accountName({ platform, username }: ChannelAccount) {
  return platform === 'tiktok' && username !== null ? `@${username}` : username
}

export function channelInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => Array.from(word)[0] ?? '')
    .join('')
    .toUpperCase()
}
