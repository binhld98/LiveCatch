import { delay } from 'msw'

/** Waits as a request to the real API might: long enough in the browser for busy states to show, short in tests. */
export function networkDelay() {
  return delay(import.meta.env.MODE === 'test' ? 100 : 500)
}

/** A placeholder avatar, drawn inline so the fake data loads nothing from another site. */
export function avatar(background: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" fill="${background}"/><circle cx="24" cy="19" r="8" fill="#fff"/><path d="M8 48a16 16 0 0 1 32 0z" fill="#fff"/></svg>`
  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}
