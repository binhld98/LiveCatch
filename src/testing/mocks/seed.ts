import type { Channel, PlanUsage } from '@/types/api.ts'

import { avatar } from './utils.ts'

// The data the fake back end starts from. Never changed: db.ts copies it.

const MINUTE = 60_000
const DAY = 24 * 60 * MINUTE

// Relative to when the app loads, so "Checked … ago" looks right on any day.
function ago(ms: number) {
  return new Date(Date.now() - ms).toISOString()
}

function tiktokProfile(username: string) {
  return `https://www.tiktok.com/@${username}`
}

// Made-up sec_uids in the real form, so their links open no one's profile.
function secUid(n: number) {
  return `MS4wLjABAAAA${String(n).padStart(64, '0')}`
}

function douyinProfile(n: number) {
  return `https://www.douyin.com/user/${secUid(n)}`
}

/** A channel as the fake back end keeps it, with the platform's stable ID the app never reads. */
export type StoredChannel = Channel & { platformId: string }

// Fills the later pages, with less detail than the first: Stopped, and older than every channel on it.
const olderChannels = (
  [
    ['tiktok', 'Harbor Mornings', 'lc.demo.harbor'],
    ['douyin', '木工小院', 'lcdemo_mugong'],
    ['tiktok', 'Tiny Synths', 'lc.demo.tinysynths'],
    ['tiktok', 'Paper Birds', 'lc.demo.paperbirds'],
    ['douyin', '茶山日常', null],
    ['tiktok', 'Second Shelf Books', 'lc.demo.secondshelf'],
    ['douyin', '阿梅剪纸', 'lcdemo_amei'],
    ['tiktok', 'Slow Rivers', 'lc.demo.slowrivers'],
    ['tiktok', 'Bike Kitchen', 'lc.demo.bikekitchen'],
    ['douyin', '夜市小吃', 'lcdemo_yeshi'],
    ['tiktok', 'Quiet Chess', 'lc.demo.quietchess'],
    ['tiktok', 'Loom and Thread', 'lc.demo.loom'],
    ['douyin', '小城钓鱼', 'lcdemo_diaoyu'],
    ['tiktok', 'Rooftop Beans', 'lc.demo.rooftopbeans'],
    ['tiktok', 'Old Maps Club', 'lc.demo.oldmaps'],
    ['douyin', '老街理发', null],
    ['tiktok', 'Glass by Hand', 'lc.demo.glass'],
    ['tiktok', 'First Light Yoga', 'lc.demo.firstlight'],
  ] as const
).map(([platform, name, username], index): StoredChannel => {
  const n = 13 + index
  return {
    id: `ch_${n}`,
    platformId: secUid(n),
    platform,
    name,
    username,
    avatarUrl: null,
    profileUrl: platform === 'tiktok' ? tiktokProfile(username) : douyinProfile(n),
    status: 'stopped',
    liveStatus: null,
    lastCheckedAt: null,
    broadcastTitle: null,
    stopReason: null,
    addedAt: ago((60 + n) * DAY),
  }
})

export const channelsSeed: StoredChannel[] = [
  {
    id: 'ch_01',
    platformId: secUid(1),
    platform: 'tiktok',
    name: 'Mai Bakes',
    username: 'lc.demo.maibakes',
    avatarUrl: avatar('#d97706'),
    profileUrl: tiktokProfile('lc.demo.maibakes'),
    status: 'recording',
    liveStatus: 'live',
    lastCheckedAt: ago(0.3 * MINUTE),
    broadcastTitle:
      'Sourdough from scratch: mixing, folding and shaping two loaves before the weekend market opens',
    stopReason: null,
    addedAt: ago(1 * DAY),
  },
  {
    id: 'ch_02',
    platformId: secUid(2),
    platform: 'douyin',
    name: '小雨的厨房',
    username: 'lcdemo_xiaoyu',
    avatarUrl: avatar('#0891b2'),
    profileUrl: douyinProfile(2),
    status: 'listening',
    liveStatus: 'live',
    lastCheckedAt: ago(1 * MINUTE),
    broadcastTitle: '周末家常菜直播',
    stopReason: null,
    addedAt: ago(2 * DAY),
  },
  {
    id: 'ch_03',
    platformId: secUid(3),
    platform: 'tiktok',
    name: 'Night Desk Radio',
    username: 'lc.demo.nightdesk',
    avatarUrl: null,
    profileUrl: tiktokProfile('lc.demo.nightdesk'),
    status: 'listening',
    liveStatus: 'notLive',
    lastCheckedAt: ago(2 * MINUTE),
    broadcastTitle: null,
    stopReason: null,
    addedAt: ago(4 * DAY),
  },
  {
    id: 'ch_04',
    platformId: secUid(4),
    platform: 'douyin',
    name: '山里人家',
    username: null,
    avatarUrl: avatar('#15803d'),
    profileUrl: douyinProfile(4),
    status: 'stopped',
    liveStatus: null,
    lastCheckedAt: null,
    broadcastTitle: null,
    stopReason: null,
    addedAt: ago(5 * DAY),
  },
  {
    id: 'ch_05',
    platformId: secUid(5),
    platform: 'tiktok',
    name: 'Retro Repair Bench',
    username: 'lc.demo.retrorepair',
    avatarUrl: avatar('#7c3aed'),
    profileUrl: tiktokProfile('lc.demo.retrorepair'),
    status: 'listening',
    liveStatus: 'unknown',
    lastCheckedAt: ago(47 * MINUTE),
    broadcastTitle: null,
    stopReason: null,
    addedAt: ago(8 * DAY),
  },
  {
    id: 'ch_06',
    platformId: secUid(6),
    platform: 'douyin',
    name: '阿杰修表',
    username: 'lcdemo88',
    avatarUrl: null,
    profileUrl: douyinProfile(6),
    status: 'stopped',
    liveStatus: null,
    lastCheckedAt: null,
    broadcastTitle: null,
    stopReason: 'hoursRanOut',
    addedAt: ago(11 * DAY),
  },
  {
    id: 'ch_07',
    platformId: secUid(7),
    platform: 'tiktok',
    name: 'The Very Long Channel Name That Never Fits on One Line',
    username: 'lc.demo.verylongusername',
    avatarUrl: avatar('#be185d'),
    profileUrl: tiktokProfile('lc.demo.verylongusername'),
    status: 'stopped',
    liveStatus: null,
    lastCheckedAt: null,
    broadcastTitle: null,
    stopReason: null,
    addedAt: ago(15 * DAY),
  },
  {
    id: 'ch_08',
    platformId: secUid(8),
    platform: 'douyin',
    name: '海边日记',
    username: null,
    avatarUrl: avatar('#1d4ed8'),
    profileUrl: douyinProfile(8),
    status: 'stopped',
    liveStatus: null,
    lastCheckedAt: null,
    broadcastTitle: null,
    stopReason: 'trialEnded',
    addedAt: ago(21 * DAY),
  },
  {
    id: 'ch_09',
    platformId: secUid(9),
    platform: 'tiktok',
    name: 'Studio Clay',
    username: 'lc.demo.studioclay',
    avatarUrl: avatar('#b45309'),
    profileUrl: tiktokProfile('lc.demo.studioclay'),
    status: 'stopped',
    liveStatus: null,
    lastCheckedAt: null,
    broadcastTitle: null,
    stopReason: 'planEnded',
    addedAt: ago(30 * DAY),
  },
  {
    id: 'ch_10',
    platformId: secUid(10),
    platform: 'douyin',
    name: '老王说车',
    username: 'lcdemo_laowang',
    avatarUrl: avatar('#475569'),
    profileUrl: douyinProfile(10),
    status: 'stopped',
    liveStatus: null,
    lastCheckedAt: null,
    broadcastTitle: null,
    stopReason: 'planChanged',
    addedAt: ago(44 * DAY),
  },
  {
    id: 'ch_11',
    platformId: secUid(11),
    platform: 'douyin',
    name: '古琴小课',
    username: 'lcdemo_guqin',
    avatarUrl: avatar('#9f1239'),
    profileUrl: douyinProfile(11),
    status: 'recording',
    liveStatus: 'live',
    lastCheckedAt: ago(0.8 * MINUTE),
    broadcastTitle: '零基础古琴入门第十二课：左手按音与走手音的练习方法，欢迎新同学提问',
    stopReason: null,
    addedAt: ago(60 * DAY),
  },
  {
    id: 'ch_12',
    platformId: secUid(12),
    platform: 'tiktok',
    name: 'Garden Hour',
    username: 'lc.demo.gardenhour',
    avatarUrl: null,
    profileUrl: tiktokProfile('lc.demo.gardenhour'),
    status: 'stopped',
    liveStatus: null,
    lastCheckedAt: null,
    broadcastTitle: null,
    stopReason: null,
    addedAt: ago(0.2 * DAY),
  },
  ...olderChannels,
]

export const planSeed: PlanUsage = {
  plan: 'pro',
  isEnded: false,
  listenerLimit: 6,
  listenersUsed: 5,
  hoursUsed: 113,
  hoursTotal: 200,
}
