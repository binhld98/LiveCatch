import { act, screen, waitFor, within } from '@testing-library/react'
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

const pageSize = 12

async function findCardNames() {
  await screen.findAllByRole('article')
  return screen.getAllByRole('heading', { level: 2 }).map(({ textContent }) => textContent)
}

describe('searching and filtering', () => {
  it.each([
    ['a name', '?q=mai+BAKES', ['Mai Bakes']],
    ['an @username', `?q=${encodeURIComponent('@LC.demo.nightdesk')}`, ['Night Desk Radio']],
    ['a 抖音号', '?q=LCDEMO_xiaoyu', ['小雨的厨房']],
    ['a status', '?status=recording', ['Mai Bakes', '古琴小课']],
    ['a search and a status', '?q=lcdemo&status=listening', ['小雨的厨房']],
  ])('opens a link with %s', async (_, search, names) => {
    renderApp(paths.channels.getHref() + search)

    expect(await findCardNames()).toEqual(names)
  })

  it('shows every channel for a status it does not know', async () => {
    renderApp(`${paths.channels.getHref()}?status=paused`)

    expect(await findCardNames()).toHaveLength(pageSize)
    expect(screen.getByRole('combobox')).toHaveTextContent('All statuses')
  })

  it('keeps a search still being typed when the status changes', async () => {
    const { user } = renderApp(paths.channels.getHref())
    await screen.findAllByRole('article')

    await user.type(screen.getByRole('searchbox', { name: 'Search channels' }), 'lcdemo')
    await user.click(screen.getByRole('combobox'))
    await user.click(await screen.findByRole('option', { name: 'Listening' }))

    await waitFor(async () => expect(await findCardNames()).toEqual(['小雨的厨房']))
  })

  it('empties the search box when a link drops the search', async () => {
    const { user } = renderApp(`${paths.channels.getHref()}?q=mai`)
    const searchBox = await screen.findByRole('searchbox', { name: 'Search channels' })
    expect(searchBox).toHaveValue('mai')

    await user.click(screen.getByRole('link', { name: 'Channels' }))

    expect(searchBox).toHaveValue('')
    await waitFor(async () => expect(await findCardNames()).toHaveLength(pageSize))
  })
})

describe('paging', () => {
  it('goes to the next page and back', async () => {
    const { user } = renderApp(`${paths.channels.getHref()}?page=2`)
    await findCard('Harbor Mornings')
    expect(screen.getByText('Page 2 of 3')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Next' }))
    await findCard('First Light Yoga')
    expect(screen.getByText('Page 3 of 3')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Previous' }))
    await findCard('Harbor Mornings')
  })

  it('returns to the first page when the search or status changes', async () => {
    const { user } = renderApp(`${paths.channels.getHref()}?page=3`)
    await findCard('First Light Yoga')

    await user.click(screen.getByRole('combobox'))
    await user.click(await screen.findByRole('option', { name: 'Stopped' }))
    await findCard('Garden Hour')
    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Next' }))
    await screen.findByText('Page 2 of 3')
    await user.type(screen.getByRole('searchbox', { name: 'Search channels' }), 'lc')
    expect(await screen.findByText('Page 1 of 2')).toBeInTheDocument()
  })

  it('stays on the page when the current status is picked again', async () => {
    const { user } = renderApp(`${paths.channels.getHref()}?page=3`)
    await findCard('First Light Yoga')

    await user.click(screen.getByRole('combobox'))
    await user.click(await screen.findByRole('option', { name: 'All statuses' }))

    await waitFor(() => expect(screen.queryByRole('option')).not.toBeInTheDocument())
    expect(screen.getByText('Page 3 of 3')).toBeInTheDocument()
  })

  it.each(['0', '-1', '1.5', 'abc'])('shows the first page for ?page=%s', async (page) => {
    renderApp(`${paths.channels.getHref()}?page=${page}`)

    await findCard('Garden Hour')
    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()
  })

  it('opens the last page for one beyond it', async () => {
    renderApp(`${paths.channels.getHref()}?status=stopped&page=9`)

    await findCard('First Light Yoga')
    expect(screen.getByText('Page 3 of 3')).toBeInTheDocument()
  })

  it('hides the page buttons when everything fits on one page', async () => {
    renderApp(`${paths.channels.getHref()}?status=recording`)

    await findCard('Mai Bakes')
    expect(screen.queryByRole('button', { name: 'Next' })).not.toBeInTheDocument()
  })
})

describe('changing a channel under a status filter', () => {
  it('takes the card off the grid once listening stops', async () => {
    const { user } = renderApp(`${paths.channels.getHref()}?status=listening`)
    const card = await findCard('Night Desk Radio')

    await user.click(within(card).getByRole('button', { name: 'Stop listening' }))

    await waitFor(() => expect(card).not.toBeInTheDocument())
  })

  it('takes the card off the grid once a recording stops', async () => {
    const { user } = renderApp(`${paths.channels.getHref()}?status=recording`)
    const card = await findCard('Mai Bakes')

    await user.click(within(card).getByRole('button', { name: 'Stop recording' }))
    const [, confirm] = within(card).getAllByRole('button', { name: 'Stop recording' })
    await user.click(confirm!)

    await waitFor(() => expect(card).not.toBeInTheDocument())
  })
})

describe('updating by itself', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  function passMinute() {
    return act(() => vi.advanceTimersByTimeAsync(60_000))
  }

  it('updates the grid and plan usage when the app stops a channel', async () => {
    renderApp(paths.channels.getHref())
    const card = await findCard('Night Desk Radio')
    const listeners = screen.getByRole('meter', { name: 'Listeners used' })
    await waitFor(() => expect(listeners).toHaveAttribute('aria-valuenow', '5'))

    const channel = db.channels.find(({ name }) => name === 'Night Desk Radio')!
    channel.status = 'stopped'
    channel.stopReason = 'hoursRanOut'
    await passMinute()

    expect(await within(card).findByText('Recording hours ran out')).toBeInTheDocument()
    await waitFor(() => expect(listeners).toHaveAttribute('aria-valuenow', '4'))
  })

  it('leaves the message of a failed first load in place', async () => {
    server.use(
      http.get(
        `${env.API_URL}/channels`,
        () => HttpResponse.json({ message: 'Server error' }, { status: 500 }),
        { once: true },
      ),
    )
    renderApp(paths.channels.getHref())
    await screen.findByText("Channels couldn't be loaded")

    await passMinute()

    expect(screen.getByText("Channels couldn't be loaded")).toBeInTheDocument()
  })

  it("doesn't reopen the overlay of a card that left and came back", async () => {
    const { user } = renderApp(`${paths.channels.getHref()}?status=recording`)
    const card = await findCard('Mai Bakes')
    await user.click(within(card).getByRole('button', { name: 'Remove' }))

    const channel = db.channels.find(({ name }) => name === 'Mai Bakes')!
    channel.status = 'listening'
    await passMinute()
    await waitFor(() => expect(card).not.toBeInTheDocument())
    channel.status = 'recording'
    await passMinute()

    await findCard('Mai Bakes')
    expect(screen.queryByText('Remove this channel?')).not.toBeInTheDocument()
  })

  it('closes the stop-recording overlay when the broadcast ends on its own', async () => {
    const { user } = renderApp(paths.channels.getHref())
    const card = await findCard('Mai Bakes')
    await user.click(within(card).getByRole('button', { name: 'Stop recording' }))
    expect(within(card).getByText('Stop recording?')).toBeInTheDocument()

    const channel = db.channels.find(({ name }) => name === 'Mai Bakes')!
    channel.status = 'listening'
    await passMinute()

    await waitFor(() => expect(within(card).queryByText('Stop recording?')).not.toBeInTheDocument())
    expect(within(card).getByRole('button', { name: 'Stop listening' })).toBeInTheDocument()
  })
})

describe('when no channel matches', () => {
  it('clears the search and the status', async () => {
    const { user } = renderApp(`${paths.channels.getHref()}?q=pottery&status=recording`)

    await user.click(await screen.findByRole('button', { name: 'Clear filters' }))

    expect(await findCardNames()).toHaveLength(pageSize)
    expect(screen.getByRole('searchbox', { name: 'Search channels' })).toHaveValue('')
    expect(screen.getByRole('combobox')).toHaveTextContent('All statuses')
  })
})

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

async function pasteLink(user: ReturnType<typeof renderApp>['user'], text: string) {
  await user.click(await screen.findByRole('button', { name: 'Add channel' }))
  const dialog = screen.getByRole('dialog', { name: 'Add channel' })
  await user.click(within(dialog).getByLabelText('Channel link'))
  await user.paste(text)
  return dialog
}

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

describe('adding a channel', () => {
  const link = 'https://www.tiktok.com/@mika.cooks'

  it('closes the dialog and puts the new card first, listening', async () => {
    const { user } = renderApp(paths.channels.getHref())
    const dialog = await pasteLink(user, link)
    await within(dialog).findByText('Mika Cooks')

    await user.click(within(dialog).getByRole('button', { name: 'Add channel' }))

    expect(await screen.findByText('Channel added')).toBeInTheDocument()
    await waitFor(() => expect(dialog).not.toBeInTheDocument())
    const [first] = screen.getAllByRole('article')
    expect(within(first!).getByRole('heading', { name: 'Mika Cooks' })).toBeInTheDocument()
    expect(within(first!).getByRole('button', { name: 'Stop listening' })).toBeInTheDocument()
  })

  it('clears a search, status and page that would hide the new card', async () => {
    const { user } = renderApp(`${paths.channels.getHref()}?q=lc&status=stopped&page=2`)
    const dialog = await pasteLink(user, link)
    await within(dialog).findByText('Mika Cooks')

    await user.click(within(dialog).getByRole('button', { name: 'Add channel' }))

    await findCard('Mika Cooks')
    expect(screen.getByRole('searchbox', { name: 'Search channels' })).toHaveValue('')
    expect(screen.getByRole('combobox')).toHaveTextContent('All statuses')
  })

  it('keeps the dialog open when the save fails, until the link changes', async () => {
    server.use(
      http.post(`${env.API_URL}/channels`, () =>
        HttpResponse.json({ message: 'Server error' }, { status: 500 }),
      ),
    )
    const { user } = renderApp(paths.channels.getHref())
    const dialog = await pasteLink(user, link)
    await within(dialog).findByText('Mika Cooks')

    await user.click(within(dialog).getByRole('button', { name: 'Add channel' }))

    const message = "The channel couldn't be added. Try again."
    expect(await within(dialog).findByText(message)).toBeInTheDocument()
    await user.type(within(dialog).getByLabelText('Channel link'), 'x')
    expect(within(dialog).queryByText(message)).not.toBeInTheDocument()
  })

  it('adds the channel as stopped when listening is refused after all', async () => {
    const { user } = renderApp(paths.channels.getHref())
    const dialog = await pasteLink(user, link)
    await within(dialog).findByRole('checkbox', { name: 'Start listening', checked: true })
    db.plan.listenerLimit = 5

    await user.click(within(dialog).getByRole('button', { name: 'Add channel' }))

    expect(await screen.findByText("Channel added. Listening couldn't start.")).toBeInTheDocument()
    const card = await findCard('Mika Cooks')
    expect(within(card).getByRole('button', { name: 'Start listening' })).toBeInTheDocument()
  })

  it('offers to add as stopped only when the plan is full', async () => {
    db.plan.listenerLimit = 5
    const { user } = renderApp(paths.channels.getHref())
    const dialog = await pasteLink(user, link)

    const checkbox = await within(dialog).findByRole('checkbox', { name: 'Start listening' })
    await waitFor(() => expect(checkbox).not.toBeChecked())
    expect(within(dialog).getByText(/All your listeners are in use/)).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Add channel' }))

    expect(await screen.findByText('Channel added')).toBeInTheDocument()
  })

  it('links to a channel already in the list by name when it has no username, and saves nothing', async () => {
    const { profileUrl } = db.channels.find(({ name }) => name === '山里人家')!
    const { user } = renderApp(paths.channels.getHref())
    const dialog = await pasteLink(user, profileUrl)

    const showInList = await within(dialog).findByRole('link', { name: 'Show in list' })
    expect(showInList).toHaveAttribute('href', `/channels?q=${encodeURIComponent('山里人家')}`)
    await user.click(within(dialog).getByRole('button', { name: 'Add channel' }))

    expect(dialog).toBeInTheDocument()
    expect(within(dialog).queryByText(/couldn't be added/)).not.toBeInTheDocument()
  })

  it('does not show stale cards on a visited page after adding a channel', async () => {
    const { user } = renderApp(`${paths.channels.getHref()}?page=2`)
    await findCard('Harbor Mornings')

    await user.click(screen.getByRole('button', { name: 'Previous' }))
    await findCard('Garden Hour')

    const dialog = await pasteLink(user, link)
    await within(dialog).findByText('Mika Cooks')
    await user.click(within(dialog).getByRole('button', { name: 'Add channel' }))
    await findCard('Mika Cooks')

    let releasePage2!: () => void
    const page2Gate = new Promise<void>((resolve) => {
      releasePage2 = resolve
    })
    server.use(
      http.get(
        `${env.API_URL}/channels`,
        async () => {
          await page2Gate
          return undefined
        },
        { once: true },
      ),
    )

    await user.click(screen.getByRole('button', { name: 'Next' }))
    expect(
      screen.queryByRole('heading', { level: 2, name: 'Harbor Mornings' }),
    ).not.toBeInTheDocument()

    releasePage2()
    const [first] = await waitFor(() => {
      const cards = screen.getAllByRole('article')
      expect(cards.length).toBeGreaterThan(0)
      return cards
    })
    expect(within(first!).getByRole('heading', { name: '古琴小课' })).toBeInTheDocument()
  })
})
