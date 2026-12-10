import { delay } from 'msw'

/** Waits as a request to the real API might: long enough in the browser for busy states to show, short in tests. */
export function networkDelay() {
  return delay(import.meta.env.MODE === 'test' ? 100 : 500)
}
