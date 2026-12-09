import { screen, within } from '@testing-library/react'

import { paths } from '@/config/paths.ts'
import { renderApp } from '@/testing/test-utils.tsx'

const pages = [
  { title: 'Overview', href: paths.overview.getHref() },
  { title: 'Channels', href: paths.channels.getHref() },
  { title: 'Recordings', href: paths.recordings.getHref() },
  { title: 'Exports', href: paths.exports.getHref() },
  { title: 'Notifications', href: paths.notifications.getHref() },
  { title: 'Account', href: paths.account.getHref() },
  { title: 'Billing', href: paths.billing.getHref() },
]

it.each(pages)('shows $title at $href, with its tab title', async ({ title, href }) => {
  renderApp(href)

  expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument()
  expect(document.title).toBe(title)
})

it('opens a page with a trailing slash', async () => {
  renderApp('/recordings/')

  expect(await screen.findByRole('heading', { level: 1, name: 'Recordings' })).toBeInTheDocument()
})

it('moves between pages from the sidebar', async () => {
  const { user } = renderApp(paths.overview.getHref())
  const nav = await screen.findByRole('navigation', { name: 'Main' })

  await user.click(within(nav).getByRole('link', { name: 'Channels' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Channels' })).toBeInTheDocument()
  expect(document.title).toBe('Channels')

  await user.click(within(nav).getByRole('link', { name: 'Exports' }))
  expect(await screen.findByRole('heading', { level: 1, name: 'Exports' })).toBeInTheDocument()
  expect(document.title).toBe('Exports')
})

it('opens Account from the user menu', async () => {
  const { user } = renderApp(paths.overview.getHref())

  await user.click(await screen.findByRole('button', { name: 'User menu' }))
  await user.click(await screen.findByRole('link', { name: 'Account' }))

  expect(await screen.findByRole('heading', { level: 1, name: 'Account' })).toBeInTheDocument()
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
