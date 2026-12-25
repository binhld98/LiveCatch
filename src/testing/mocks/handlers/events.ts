import { sse } from 'msw'

import { env } from '@/config/env.ts'
import { addEventClient } from '@/testing/mocks/event-stream.ts'
import type { ChannelEvents } from '@/types/api.ts'

export const eventsHandlers = [
  sse<ChannelEvents>(`${env.API_URL}/events`, ({ client }) => {
    addEventClient(client)
    // Node's fetch waits for a first byte before it reports the connection as open.
    client.send({ retry: import.meta.env.MODE === 'test' ? 10 : 3000 })
  }),
]
