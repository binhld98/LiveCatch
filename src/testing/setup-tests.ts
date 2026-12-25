import './event-source.ts'
import '@testing-library/jest-dom/vitest'
import { toast } from 'sonner'

import { useUpgradeDialog } from '@/stores/upgrade-dialog.ts'

import { resetDb } from './mocks/db.ts'
import { server } from './mocks/server.ts'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  server.resetHandlers()
  resetDb()
  // Sonner keeps its toasts at module level, so they'd show again in the next test's Toaster.
  toast.dismiss()
  // Zustand stores live at module level too.
  useUpgradeDialog.setState(useUpgradeDialog.getInitialState())
})
afterAll(() => server.close())

// jsdom has no layout to scroll, and logs an error when asked to.
window.scrollTo = () => {}

function matchesWidthQuery(query: string) {
  const width = window.innerWidth
  const min = /\(min-width:\s*(\d+)px\)/.exec(query)
  const max = /\(max-width:\s*(\d+)px\)/.exec(query)
  return (!min || width >= Number(min[1])) && (!max || width <= Number(max[1]))
}

// jsdom has no matchMedia. The stub answers width queries from window.innerWidth and fires
// "change" on resize when the answer flips, so setViewportWidth() can switch layouts.
window.matchMedia = (query) => {
  const mql = new EventTarget() as MediaQueryList
  let matches = matchesWidthQuery(query)
  window.addEventListener('resize', () => {
    if (matchesWidthQuery(query) === matches) return
    matches = !matches
    mql.dispatchEvent(Object.assign(new Event('change'), { matches, media: query }))
  })
  Object.defineProperty(mql, 'matches', { get: () => matchesWidthQuery(query) })
  return Object.assign(mql, {
    media: query,
    onchange: null,
    addListener: (listener: EventListener) => mql.addEventListener('change', listener),
    removeListener: (listener: EventListener) => mql.removeEventListener('change', listener),
  })
}
