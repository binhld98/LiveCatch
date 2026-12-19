import { screen } from '@testing-library/react'

import { renderApp } from '@/testing/test-utils.tsx'

it('opens a page with a trailing slash', async () => {
  renderApp('/recordings/')

  expect(await screen.findByRole('heading', { level: 1, name: 'Recordings' })).toBeInTheDocument()
})

it('shows the not-found page outside the app layout', async () => {
  renderApp('/no-such-page')

  expect(
    await screen.findByRole('heading', { level: 1, name: 'Page not found' }),
  ).toBeInTheDocument()
  expect(document.title).toBe('Page not found')
  expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
})
