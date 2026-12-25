import type { Channel, LiveStatus, StopReason } from '@/types/api.ts'

import { db } from './db.ts'
import { sendEvent } from './event-stream.ts'

// What the back end does to channels between the user's requests: save the change, then send its event.

function findByName(name: string): Channel {
  const channel = db.channels.find((stored) => stored.name === name)
  if (!channel) throw new Error(`No channel named ${name}`)
  return channel
}

function changeStatus(name: string, changes: Partial<Channel>) {
  const channel = findByName(name)
  Object.assign(channel, changes)
  sendEvent({ event: 'channelStatusChanged', data: { channelId: channel.id } })
}

export function checkChannel(
  name: string,
  liveStatus: LiveStatus,
  broadcastTitle: string | null = null,
) {
  const channel = findByName(name)
  const check = { liveStatus, broadcastTitle, lastCheckedAt: new Date().toISOString() }
  Object.assign(channel, check)
  sendEvent({ event: 'channelChecked', data: { channelId: channel.id, ...check } })
}

export function startRecording(name: string, broadcastTitle: string | null = null) {
  changeStatus(name, {
    status: 'recording',
    liveStatus: 'live',
    lastCheckedAt: new Date().toISOString(),
    broadcastTitle,
    stopReason: null,
  })
}

export function endRecording(name: string) {
  changeStatus(name, {
    status: 'listening',
    liveStatus: 'notLive',
    lastCheckedAt: new Date().toISOString(),
    broadcastTitle: null,
  })
}

export function stopChannel(name: string, stopReason: StopReason) {
  changeStatus(name, {
    status: 'stopped',
    liveStatus: null,
    lastCheckedAt: null,
    broadcastTitle: null,
    stopReason,
  })
}
