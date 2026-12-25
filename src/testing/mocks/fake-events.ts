import type { ChannelStatus } from '@/types/api.ts'

import { checkChannel, endRecording, startRecording, stopChannel } from './channel-changes.ts'
import { db } from './db.ts'
import { eventClients } from './event-stream.ts'

type Step = {
  name: string
  // The user can stop or remove the channel at any time, so a step plays only from these.
  from: ChannelStatus[]
  play: (name: string) => void
}

const steps: Step[] = [
  {
    name: 'Night Desk Radio',
    from: ['listening'],
    play: (name) => checkChannel(name, 'live', 'Songs for a long drive'),
  },
  {
    name: 'Night Desk Radio',
    from: ['listening'],
    play: (name) => startRecording(name, 'Songs for a long drive'),
  },
  {
    name: 'Retro Repair Bench',
    from: ['listening'],
    play: (name) => checkChannel(name, 'notLive'),
  },
  {
    name: 'Night Desk Radio',
    from: ['recording'],
    play: (name) => checkChannel(name, 'live', 'Songs for a long drive: requests hour'),
  },
  {
    name: 'Night Desk Radio',
    from: ['recording'],
    play: endRecording,
  },
  {
    name: 'Retro Repair Bench',
    from: ['listening'],
    play: (name) => checkChannel(name, 'unknown'),
  },
  {
    name: 'Retro Repair Bench',
    from: ['listening'],
    play: (name) => stopChannel(name, 'planChanged'),
  },
]

let nextStep = 0
let timer: ReturnType<typeof setInterval> | undefined

function canPlay({ name, from }: Step) {
  return db.channels.some((channel) => channel.name === name && from.includes(channel.status))
}

function playNextStep() {
  // With no page listening, a change would go unseen.
  if (eventClients.size === 0) return
  const upcoming = [...steps.slice(nextStep), ...steps.slice(0, nextStep)]
  const step = upcoming.find(canPlay)
  if (!step) return
  nextStep = (steps.indexOf(step) + 1) % steps.length
  step.play(step.name)
}

function pause() {
  clearInterval(timer)
}

function play(everySeconds = 10) {
  pause()
  timer = setInterval(playNextStep, everySeconds * 1000)
}

/** Plays the steps in a loop, and lets QA control them from the browser console as `fakeEvents`. */
export function startFakeEvents() {
  Object.assign(window, {
    fakeEvents: { pause, play, checkChannel, startRecording, endRecording, stopChannel },
  })
  play()
}
