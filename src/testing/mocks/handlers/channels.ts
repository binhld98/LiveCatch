import { http, HttpResponse } from 'msw'

import { env } from '@/config/env.ts'
import { countListeners, db } from '@/testing/mocks/db.ts'
import { networkDelay } from '@/testing/mocks/utils.ts'
import type {
  Channel,
  ChannelList,
  ListeningRefusalCode,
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

export const channelsHandlers = [
  http.get(`${env.API_URL}/channels`, async () => {
    await networkDelay()
    const items = db.channels.toSorted((a, b) => Date.parse(b.addedAt) - Date.parse(a.addedAt))
    return HttpResponse.json<ChannelList>({ items, total: items.length })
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
        // The fake checks the channel at once, so it never sits Listening with no live status.
        Object.assign(channel, {
          status: 'listening',
          liveStatus: 'notLive',
          lastCheckedAt: new Date().toISOString(),
          broadcastTitle: null,
          stopReason: null,
        } satisfies Partial<Channel>)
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
