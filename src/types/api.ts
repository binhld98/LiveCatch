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
  // From the server: a Douyin profile link can't be built from the 抖音号.
  profileUrl: string
  status: ChannelStatus
  // Null while the channel is stopped. A recording channel is always live.
  liveStatus: LiveStatus | null
  // Null while the channel is stopped, or before its first check.
  lastCheckedAt: string | null
  // The running broadcast's title. Null when there is no broadcast, or it has no title.
  broadcastTitle: string | null
  // Why the app turned listening off. Null unless the channel is stopped and the app, not the user, stopped it.
  stopReason: StopReason | null
  addedAt: string
}

export type ChannelListRequest = {
  // Matches the name, the "@username" or the 抖音号, ignoring case.
  q?: string
  status?: ChannelStatus
  // From 1, which is also the default. The server fixes how many channels a page holds.
  page?: number
}

export type ChannelList = {
  // One page of the matching channels. Empty beyond the last page.
  items: Channel[]
  // Matching channels on every page.
  total: number
}

/** A channel the server found from a pasted link, before it's added. */
export type ChannelPreview = {
  // The platform's stable ID (secUid / sec_uid).
  platformId: string
  platform: Platform
  name: string
  // As in Channel.
  username: string | null
  avatarUrl: string | null
  isLive: boolean
  // Whether the user already added it. The server matches platformId, because usernames can change.
  isInList: boolean
}

export type ListeningRefusalCode = 'trialEnded' | 'planEnded' | 'noHoursLeft' | 'listenerLimit'

/** A refusal is an expected answer, not a failure: the plan doesn't allow another listener. */
export type StartListeningResult =
  | { status: 'started'; channel: Channel }
  | { status: 'refused'; refusalCode: ListeningRefusalCode }

export type AddChannelRequest = {
  link: string
  startListening: boolean
}

export type AddChannelResult = {
  channel: Channel
  // Why listening couldn't start, so the channel was added as stopped. Null when it started, or wasn't asked for.
  refusalCode: ListeningRefusalCode | null
}

export type Plan = 'trial' | 'plus' | 'pro' | 'max'

export type PlanUsage = {
  plan: Plan
  isEnded: boolean
  listenerLimit: number
  // Channels that are Listening or Recording.
  listenersUsed: number
  hoursUsed: number
  hoursTotal: number
}

/** What the server sends on `GET /events`, by event name. */
export type ChannelEvents = {
  // A check that left the channel status as it was.
  channelChecked: {
    channelId: string
    liveStatus: LiveStatus
    lastCheckedAt: string
    broadcastTitle: string | null
  }
  // Carries no new status: the lists a channel belongs to change with it, and only the server knows them.
  channelStatusChanged: { channelId: string }
}
