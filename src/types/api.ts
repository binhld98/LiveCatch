export type Platform = 'tiktok' | 'douyin'

export type ChannelStatus = 'stopped' | 'listening' | 'recording'

export type LiveStatus = 'live' | 'notLive' | 'unknown'

export type StopReason = 'hoursRanOut' | 'trialEnded' | 'planEnded' | 'planChanged'

export type Channel = {
  id: string
  platform: Platform
  name: string
  // TikTok: the username, without "@". Douyin: the 抖音号, or null when the platform returns none.
  username: string | null
  avatarUrl: string | null
  profileUrl: string
  status: ChannelStatus
  // Null while the channel is stopped. A recording channel is always live.
  liveStatus: LiveStatus | null
  lastCheckedAt: string | null
  broadcastTitle: string | null
  // Null unless the app (not the user) stopped the channel.
  stopReason: StopReason | null
  addedAt: string
}

export type ChannelListRequest = {
  q?: string
  status?: ChannelStatus
  // 1-based.
  page?: number
}

export type ChannelList = {
  items: Channel[]
  total: number
}

export type ChannelPreview = {
  platformId: string
  platform: Platform
  name: string
  username: string | null
  avatarUrl: string | null
  isLive: boolean
  isInList: boolean
}

export type ListeningRefusalCode = 'trialEnded' | 'planEnded' | 'noHoursLeft' | 'listenerLimit'

export type StartListeningResult =
  | { status: 'started'; channel: Channel }
  | { status: 'refused'; refusalCode: ListeningRefusalCode }

export type AddChannelRequest = {
  link: string
  startListening: boolean
}

export type AddChannelResult = {
  channel: Channel
  refusalCode: ListeningRefusalCode | null
}

export type Plan = 'trial' | 'plus' | 'pro' | 'max'

export type PlanUsage = {
  plan: Plan
  isEnded: boolean
  listenerLimit: number
  listenersUsed: number
  hoursUsed: number
  hoursTotal: number
}
