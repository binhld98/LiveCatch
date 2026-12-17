import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'

import { env } from '@/config/env.ts'
import { paths } from '@/config/paths.ts'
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
    const overlay = within(card).getByRole('alertdialog', { name: 'Remove this channel?' })
    expect(overlay).toHaveAccessibleDescription('Its recordings stay until they expire.')
    await user.click(within(overlay).getByRole('button', { name: 'Remove channel' }))

    expect(await screen.findByText('Channel removed')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2, name: '山里人家' })).not.toBeInTheDocument()
  })

  it('warns that a recording in progress stops', async () => {
    const { user } = renderApp(paths.channels.getHref())
    const card = await findCard('Mai Bakes')

    await user.click(within(card).getByRole('button', { name: 'Remove' }))

    expect(within(card).getByRole('alertdialog')).toHaveAccessibleDescription(
      'Its recordings stay until they expire. The recording in progress stops now and keeps what was captured.',
    )
  })

  it('keeps the card on Cancel or Escape', async () => {
    const { user } = renderApp(paths.channels.getHref())
    const card = await findCard('山里人家')

    await user.click(within(card).getByRole('button', { name: 'Remove' }))
    await user.click(within(card).getByRole('button', { name: 'Cancel' }))
    expect(within(card).queryByRole('alertdialog')).not.toBeInTheDocument()

    await user.click(within(card).getByRole('button', { name: 'Remove' }))
    await user.keyboard('{Escape}')
    expect(within(card).queryByRole('alertdialog')).not.toBeInTheDocument()
    expect(card).toBeInTheDocument()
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
    await waitFor(() => expect(within(card).queryByRole('alertdialog')).not.toBeInTheDocument())
    expect(screen.getByRole('heading', { level: 2, name: '山里人家' })).toBeInTheDocument()
  })
})
