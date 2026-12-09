import { env } from '@/config/env.ts'

/** Starts the fake API in the browser when .env turns mocking on. Loads MSW only then. */
export async function enableMocking() {
  if (!env.ENABLE_API_MOCKING) return
  const { worker } = await import('./browser.ts')
  await worker.start({
    // Under BASE_URL, so the worker registers on the Pages build too.
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
    // Vite's module and asset requests go through the worker too, and aren't the API's.
    onUnhandledFrame: 'bypass',
  })
}
