import '@testing-library/jest-dom/vitest'
import { toast } from 'sonner'

import { useUpgradeDialog } from '@/stores/upgrade-dialog.ts'

import { resetDb } from './mocks/db.ts'
import { server } from './mocks/server.ts'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  server.resetHandlers()
  resetDb()
  toast.dismiss()
  useUpgradeDialog.setState(useUpgradeDialog.getInitialState())
})
afterAll(() => server.close())

// jsdom has no layout to scroll, and logs an error when asked to.
window.scrollTo = () => {}

// jsdom has no matchMedia; no query matches, so tests run on desktop in the light theme.
window.matchMedia = (query) =>
  Object.assign(new EventTarget() as MediaQueryList, {
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
  })
