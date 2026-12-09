import { focusManager, type QueryClient } from '@tanstack/react-query'
import { act, screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'

import { env } from '@/config/env.ts'
import { paths } from '@/config/paths.ts'
import { buildChannel, buildPlanUsage } from '@/testing/data-generators.ts'
import { db } from '@/testing/mocks/db.ts'
import { server } from '@/testing/mocks/server.ts'
import { renderApp } from '@/testing/test-utils.tsx'

function fail(method: 'get' | 'post', path: string) {
  server.use(
    http[method](`${env.API_URL}${path}`, () =>
      HttpResponse.json({ message: 'Server error' }, { status: 500 }),
    ),
  )
}

// Waits until the list has been fetched and the page has taken in the answer.
async function waitForChannelList(queryClient: QueryClient) {
  await waitFor(() => expect(queryClient.isFetching({ queryKey: ['channels'] })).toBe(0))
  // TanStack Query hands results to React on a timer.
  await act(() => new Promise((resolve) => setTimeout(resolve, 0)))
}

beforeEach(() => {
  db.channels = [
    buildChannel({ id: 'garden-hour', name: 'Garden Hour' }),
    buildChannel({
      id: 'night-desk',
      name: 'Night Desk Radio',
      status: 'listening',
      liveStatus: 'notLive',
      lastCheckedAt: '2026-01-01T00:00:00.000Z',
    }),
    buildChannel({
      id: 'mai-bakes',
      name: 'Mai Bakes',
      status: 'recording',
      liveStatus: 'live',
      lastCheckedAt: '2026-01-01T00:00:00.000Z',
    }),
  ]
  db.plan = buildPlanUsage()
})

afterEach(() => {
  // Back to reading focus from the document, after a test that faked it.
  focusManager.setFocused(undefined)
})

async function findCard(channelName: string) {
  const name = await screen.findByText(channelName)
  const card = name.closest('article')
  if (!card) throw new Error(`No card for ${channelName}`)
  return within(card)
}

function renderChannels() {
  return renderApp(paths.channels.getHref())
}

it('shows the empty state when the user has no channels', async () => {
  db.channels = []
  renderChannels()

  expect(await screen.findByText('No channels yet')).toBeInTheDocument()
})

it('shows "Try again" when loading fails, and loads on retry', async () => {
  fail('get', '/channels')
  const { user } = renderChannels()

  expect(await screen.findByText("Channels couldn't be loaded")).toBeInTheDocument()

  server.resetHandlers()
  await user.click(screen.getByRole('button', { name: 'Try again' }))
  expect(await screen.findByText('Garden Hour')).toBeInTheDocument()
})

it('keeps the grid when a reload fails', async () => {
  const { queryClient } = renderChannels()
  await screen.findByText('Garden Hour')

  fail('get', '/channels')
  act(() => {
    focusManager.setFocused(false)
    focusManager.setFocused(true)
  })
  await waitForChannelList(queryClient)

  expect(screen.getByText('Garden Hour')).toBeInTheDocument()
  expect(screen.queryByText("Channels couldn't be loaded")).not.toBeInTheDocument()
})

it('toasts when starting listening fails', async () => {
  fail('post', '/channels/:channelId/start-listening')
  const { user } = renderChannels()

  await user.click((await findCard('Garden Hour')).getByRole('button', { name: 'Start listening' }))

  expect(await screen.findByText("Couldn't start listening. Try again.")).toBeInTheDocument()
})

it('toasts when stopping listening fails', async () => {
  fail('post', '/channels/:channelId/stop-listening')
  const { user } = renderChannels()

  await user.click(
    (await findCard('Night Desk Radio')).getByRole('button', { name: 'Stop listening' }),
  )

  expect(await screen.findByText("Couldn't stop listening. Try again.")).toBeInTheDocument()
})

describe('stopping a recording', () => {
  async function stopRecording(user: ReturnType<typeof renderChannels>['user']) {
    const card = await findCard('Mai Bakes')
    await user.click(card.getByRole('button', { name: 'Stop recording' }))
    const overlay = await card.findByRole('alertdialog', { name: 'Stop recording?' })
    await user.click(within(overlay).getByRole('button', { name: 'Stop recording' }))
    return card
  }

  it('stops the channel after the user confirms', async () => {
    const { user } = renderChannels()

    const card = await stopRecording(user)

    expect(await card.findByRole('button', { name: 'Start listening' })).toBeInTheDocument()
  })

  it('toasts when it fails', async () => {
    fail('post', '/channels/:channelId/stop-recording')
    const { user } = renderChannels()

    await stopRecording(user)

    expect(await screen.findByText("Couldn't stop recording. Try again.")).toBeInTheDocument()
  })
})

describe('a start the plan refuses opens the upgrade dialog', () => {
  async function startListening() {
    const { user } = renderChannels()
    await user.click(
      (await findCard('Garden Hour')).getByRole('button', { name: 'Start listening' }),
    )
  }

  it('when every listener is in use', async () => {
    db.plan.listenerLimit = 2
    await startListening()

    expect(
      await screen.findByRole('dialog', { name: 'All your listeners are in use' }),
    ).toBeInTheDocument()
  })

  it('when no recording hours are left', async () => {
    db.plan.hoursUsed = db.plan.hoursTotal
    await startListening()

    expect(
      await screen.findByRole('dialog', { name: 'No recording hours left' }),
    ).toBeInTheDocument()
  })

  it('when the trial has ended', async () => {
    Object.assign(db.plan, { plan: 'trial', isEnded: true })
    await startListening()

    expect(await screen.findByRole('dialog', { name: 'Your trial has ended' })).toBeInTheDocument()
  })

  it('when the plan has ended', async () => {
    db.plan.isEnded = true
    await startListening()

    expect(await screen.findByRole('dialog', { name: 'Your plan has ended' })).toBeInTheDocument()
  })
})
