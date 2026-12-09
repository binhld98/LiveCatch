import { screen } from '@testing-library/react'

import { renderApp } from '@/testing/test-utils.tsx'

it('opens a page with a trailing slash', async () => {
  renderApp('/recordings/')

  expect(await screen.findByRole('heading', { level: 1, name: 'Recordings' })).toBeInTheDocument()
})

it('shows the not-found page outside the app layout', async () => {
  const { user } = renderApp('/no-such-page')

  expect(
    await screen.findByRole('heading', { level: 1, name: '404 not found' }),
  ).toBeInTheDocument()
  expect(document.title).toBe('404 not found')
  expect(screen.queryByRole('navigation', { name: 'Main' })).not.toBeInTheDocument()

  await user.click(screen.getByRole('link', { name: 'Go to Overview' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Overview' })).toBeInTheDocument()
})
