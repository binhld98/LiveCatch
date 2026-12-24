import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'

import { env } from '@/config/env.ts'
import { paths } from '@/config/paths.ts'
import { db } from '@/testing/mocks/db.ts'
import { server } from '@/testing/mocks/server.ts'
import { renderApp } from '@/testing/test-utils.tsx'

async function findCard(name: string) {
  const heading = await screen.findByRole('heading', { level: 2, name })
  return heading.closest('article')!
}

describe('removing a channel', () => {
  it('takes the card off the grid and says so', async () => {
    const { user } = renderApp(paths.channels.getHref())
    const card = await findCard('山里人家')

    await user.click(within(card).getByRole('button', { name: 'Remove' }))
    await user.click(within(card).getByRole('button', { name: 'Remove channel' }))

    expect(await screen.findByText('Channel removed')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: '山里人家' })).not.toBeInTheDocument()
  })

  it('warns that a recording in progress stops', async () => {
    const { user } = renderApp(paths.channels.getHref())
    const card = await findCard('Mai Bakes')

    await user.click(within(card).getByRole('button', { name: 'Remove' }))

    expect(
      within(card).getByText(
        'Its recordings stay until they expire. The recording in progress stops now and keeps what was captured.',
      ),
    ).toBeInTheDocument()
  })

  it('frees a listener when a Listening channel goes', async () => {
    const { user } = renderApp(paths.channels.getHref())
    const card = await findCard('Night Desk Radio')
    const listeners = screen.getByRole('meter', { name: 'Listeners used' })
    await waitFor(() => expect(listeners).toHaveAttribute('aria-valuenow', '5'))

    await user.click(within(card).getByRole('button', { name: 'Remove' }))
    await user.click(within(card).getByRole('button', { name: 'Remove channel' }))

    await waitFor(() => expect(listeners).toHaveAttribute('aria-valuenow', '4'))
  })

  it('closes the overlay and keeps the card when the remove fails', async () => {
    server.use(
      http.delete(`${env.API_URL}/channels/:channelId`, () =>
        HttpResponse.json({ message: 'Server error' }, { status: 500 }),
      ),
    )
    const { user } = renderApp(paths.channels.getHref())
    const card = await findCard('山里人家')

    await user.click(within(card).getByRole('button', { name: 'Remove' }))
    await user.click(within(card).getByRole('button', { name: 'Remove channel' }))

    expect(await screen.findByText("Couldn't remove the channel. Try again.")).toBeInTheDocument()
    await waitFor(() =>
      expect(within(card).queryByText('Remove this channel?')).not.toBeInTheDocument(),
    )
    expect(screen.getByRole('heading', { level: 2, name: '山里人家' })).toBeInTheDocument()
  })
})

describe('starting listening when the plan refuses', () => {
  beforeEach(() => {
    db.plan.listenerLimit = 5
  })

  it('opens the upgrade dialog on the page the user moved to', async () => {
    const { user } = renderApp(paths.channels.getHref())
    const card = await findCard('山里人家')

    await user.click(within(card).getByRole('button', { name: 'Start listening' }))
    await user.click(screen.getByRole('link', { name: 'Overview' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Overview' })).toBeInTheDocument()
    expect(
      await screen.findByRole('dialog', { name: 'All your listeners are in use' }),
    ).toBeInTheDocument()
  })
})

describe('finding a channel to add', () => {
  it('replaces share text with its link', async () => {
    const { user } = renderApp(paths.channels.getHref())
    await user.click(await screen.findByRole('button', { name: 'Add channel' }))
    const dialog = screen.getByRole('dialog', { name: 'Add channel' })
    const input = within(dialog).getByLabelText('Channel link')

    await user.click(input)
    await user.paste(
      "Check out Mika Cooks's LIVE on TikTok! https://www.tiktok.com/@mika.cooks/live",
    )

    expect(input).toHaveValue('https://www.tiktok.com/@mika.cooks/live')
  })
})
