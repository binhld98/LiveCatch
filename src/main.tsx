import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import './index.css'
import { App } from './app/app.tsx'

// Read raw so Vite inlines it at build time and drops the fake API from builds without it.
if (import.meta.env.VITE_APP_ENABLE_API_MOCKING === 'true') {
  const { worker } = await import('./testing/mocks/browser.ts')
  // Before the first render, so the app's first requests already reach the fake API.
  await worker.start({
    // Under BASE_URL, so the worker registers on the Pages build too.
    serviceWorker: { url: `${import.meta.env.BASE_URL}mockServiceWorker.js` },
    // Vite's module and asset requests go through the worker too, and aren't the API's.
    onUnhandledFrame: 'bypass',
  })
  const { startFakeEvents } = await import('./testing/mocks/fake-events.ts')
  startFakeEvents()
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
