import type { ServerSentEventMessage, ServerSentEventResolverExtras } from 'msw'

import type { ChannelEvents } from '@/types/api.ts'

type EventClient = ServerSentEventResolverExtras<ChannelEvents, never>['client']

type CloseEmitter = { on: (type: 'close' | 'error', listener: () => void) => void }

/** The app's open connections to the fake event stream. */
export const eventClients = new Set<EventClient>()

export function addEventClient(client: EventClient) {
  eventClients.add(client)
  // MSW 3.0 tells a handler nothing when the app closes its connection, and logs an error on each later
  // send to it. Only this internal emitter knows.
  const emitter: CloseEmitter = Reflect.get(client, Symbol.for('kClientEmitter'))
  emitter.on('close', () => eventClients.delete(client))
  emitter.on('error', () => eventClients.delete(client))
}

export function sendEvent(message: ServerSentEventMessage<ChannelEvents>) {
  for (const client of eventClients) client.send(message)
}
