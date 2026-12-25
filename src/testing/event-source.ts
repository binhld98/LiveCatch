import { EventSource } from 'eventsource'

// jsdom has no EventSource, and Node's own fails with jsdom's Event. MSW's sse() needs one when it's called.
globalThis.EventSource = EventSource as unknown as typeof globalThis.EventSource
