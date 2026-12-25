import { pick } from 'es-toolkit'
import { http, HttpResponse } from 'msw'

import { env } from '@/config/env.ts'
import { countListeners, db } from '@/testing/mocks/db.ts'
import type { StoredChannel } from '@/testing/mocks/seed.ts'
import { avatar, networkDelay } from '@/testing/mocks/utils.ts'
import type {
  AddChannelRequest,
  AddChannelResult,
  Channel,
  ChannelList,
  ChannelPreview,
  ListeningRefusalCode,
  Platform,
  StartListeningResult,
} from '@/types/api.ts'

type ChannelParams = { channelId: string }

function findChannel(channelId: string) {
  return db.channels.find(({ id }) => id === channelId)
}

function noChannel(channelId: string) {
  return HttpResponse.json({ message: `No channel ${channelId}` }, { status: 404 })
}

function markStoppedByUser(channel: Channel) {
  Object.assign(channel, {
    status: 'stopped',
    liveStatus: null,
    lastCheckedAt: null,
    broadcastTitle: null,
    stopReason: null,
  } satisfies Partial<Channel>)
}

// The fake checks the channel at once, so it never sits Listening with no live status.
function markListening(channel: Channel) {
  Object.assign(channel, {
    status: 'listening',
    liveStatus: 'notLive',
    lastCheckedAt: new Date().toISOString(),
    broadcastTitle: null,
    stopReason: null,
  } satisfies Partial<Channel>)
}

// Null when listening may start. An ended trial or plan wins over hours, and hours over the listener limit.
function getListeningRefusalCode(): ListeningRefusalCode | null {
  const { plan, isEnded, hoursUsed, hoursTotal, listenerLimit } = db.plan
  if (isEnded) {
    return plan === 'trial' ? 'trialEnded' : 'planEnded'
  }
  if (hoursUsed >= hoursTotal) {
    return 'noHoursLeft'
  }
  if (countListeners() >= listenerLimit) {
    return 'listenerLimit'
  }
  return null
}

function preview(
  platform: Platform,
  username: string,
  isLive: boolean,
  platformId = `MS4wLjABAAAA-${platform}-${username}`,
): ChannelPreview {
  const listed = db.channels.find(
    (channel) =>
      channel.platform === platform &&
      (channel.platformId === platformId || channel.username === username),
  )
  if (listed) {
    return {
      ...pick(listed, ['platformId', 'platform', 'name', 'username', 'avatarUrl']),
      isLive,
      isInList: true,
    }
  }
  return {
    platformId,
    platform,
    name: username
      .split(/[._-]/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' '),
    username,
    avatarUrl: avatar('#0f766e'),
    isLive,
    isInList: false,
  }
}

// The fake reads the channel from the link instead of asking the platform. A short link's code stands in for the username.
function previewFromLink(link: string): ChannelPreview | null {
  if (!URL.canParse(link)) return null
  const { hostname, pathname } = new URL(link)
  const host = hostname.replace(/^(?:www|m)\./, '')
  const [first = '', second = ''] = pathname.split('/').filter(Boolean)

  if (host === 'tiktok.com' && first.startsWith('@')) {
    return preview('tiktok', first.slice(1), second === 'live')
  }
  if (host === 'tiktok.com' && first === 't' && second) return preview('tiktok', second, false)
  if ((host === 'vm.tiktok.com' || host === 'vt.tiktok.com') && first) {
    return preview('tiktok', first, false)
  }
  if (host === 'live.douyin.com' && first) return preview('douyin', first, true)
  if (host === 'douyin.com' && first === 'user' && second) {
    return preview('douyin', second.slice(-8), false, second)
  }
  if (host === 'v.douyin.com' && first) return preview('douyin', first, false)
  return null
}

function matchesSearch({ platform, name, username }: Channel, q: string) {
  const account = platform === 'tiktok' ? `@${username}` : (username ?? '')
  return [name, account].some((text) => text.toLowerCase().includes(q.toLowerCase()))
}

const pageSize = 12

function readPage(searchParams: URLSearchParams) {
  const page = Number(searchParams.get('page'))
  return Number.isInteger(page) && page >= 1 ? page : 1
}

export const channelsHandlers = [
  http.get(`${env.API_URL}/channels`, async ({ request }) => {
    await networkDelay()
    const { searchParams } = new URL(request.url)
    const q = searchParams.get('q') ?? ''
    const status = searchParams.get('status')
    const start = (readPage(searchParams) - 1) * pageSize
    const matches = db.channels
      .filter((channel) => matchesSearch(channel, q) && (!status || channel.status === status))
      .toSorted((a, b) => Date.parse(b.addedAt) - Date.parse(a.addedAt))
    return HttpResponse.json<ChannelList>({
      items: matches.slice(start, start + pageSize),
      total: matches.length,
    })
  }),

  http.post<never, AddChannelRequest>(`${env.API_URL}/channels`, async ({ request }) => {
    await networkDelay()
    const { link, startListening } = await request.json()
    const channelPreview = previewFromLink(link)
    if (!channelPreview) {
      return HttpResponse.json({ message: `No channel found for ${link}` }, { status: 404 })
    }
    if (channelPreview.isInList) {
      return HttpResponse.json({ message: 'Already in the list' }, { status: 409 })
    }
    const { platformId, platform, name, username, avatarUrl } = channelPreview
    const channel: StoredChannel = {
      id: `ch_${crypto.randomUUID()}`,
      platformId,
      platform,
      name,
      username,
      avatarUrl,
      profileUrl:
        platform === 'tiktok'
          ? `https://www.tiktok.com/@${username}`
          : `https://www.douyin.com/user/${platformId}`,
      status: 'stopped',
      liveStatus: null,
      lastCheckedAt: null,
      broadcastTitle: null,
      stopReason: null,
      addedAt: new Date().toISOString(),
    }
    const refusalCode = startListening ? getListeningRefusalCode() : null
    if (startListening && !refusalCode) markListening(channel)
    db.channels.push(channel)
    return HttpResponse.json<AddChannelResult>({ channel, refusalCode }, { status: 201 })
  }),

  http.get(`${env.API_URL}/channel-preview`, async ({ request }) => {
    await networkDelay()
    const link = new URL(request.url).searchParams.get('link') ?? ''
    const channelPreview = previewFromLink(link)
    if (!channelPreview) {
      return HttpResponse.json({ message: `No channel found for ${link}` }, { status: 404 })
    }
    return HttpResponse.json<ChannelPreview>(channelPreview)
  }),

  http.post<ChannelParams>(
    `${env.API_URL}/channels/:channelId/start-listening`,
    async ({ params: { channelId } }) => {
      await networkDelay()
      const channel = findChannel(channelId)
      if (!channel) return noChannel(channelId)
      if (channel.status === 'stopped') {
        const refusalCode = getListeningRefusalCode()
        if (refusalCode) {
          return HttpResponse.json<StartListeningResult>({ status: 'refused', refusalCode })
        }
        markListening(channel)
      }
      return HttpResponse.json<StartListeningResult>({ status: 'started', channel })
    },
  ),

  http.post<ChannelParams>(
    `${env.API_URL}/channels/:channelId/stop-listening`,
    async ({ params: { channelId } }) => {
      await networkDelay()
      const channel = findChannel(channelId)
      if (!channel) return noChannel(channelId)
      if (channel.status === 'recording') {
        return HttpResponse.json(
          { message: `Channel ${channelId} is recording, so it needs stop-recording` },
          { status: 409 },
        )
      }
      markStoppedByUser(channel)
      return HttpResponse.json<Channel>(channel)
    },
  ),

  http.post<ChannelParams>(
    `${env.API_URL}/channels/:channelId/stop-recording`,
    async ({ params: { channelId } }) => {
      await networkDelay()
      const channel = findChannel(channelId)
      if (!channel) return noChannel(channelId)
      markStoppedByUser(channel)
      return HttpResponse.json<Channel>(channel)
    },
  ),

  http.delete<ChannelParams>(
    `${env.API_URL}/channels/:channelId`,
    async ({ params: { channelId } }) => {
      await networkDelay()
      const index = db.channels.findIndex(({ id }) => id === channelId)
      if (index === -1) return noChannel(channelId)
      db.channels.splice(index, 1)
      return new HttpResponse(null, { status: 204 })
    },
  ),
]
