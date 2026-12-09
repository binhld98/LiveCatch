import { focusManager } from '@tanstack/react-query'
import { act, screen, within } from '@testing-library/react'

import { paths } from '@/config/paths.ts'
import { listChannels } from '@/fake-api/channels.ts'
import { db } from '@/fake-api/db.ts'
import type { Scenario } from '@/fake-api/scenarios.ts'
import { renderApp } from '@/testing/test-utils.tsx'

const scenarios = vi.hoisted(() => new Set<string>())

vi.mock('@/fake-api/scenarios.ts', () => ({
  isScenarioOn: (scenario: string) => scenarios.has(scenario),
}))

vi.mock('@/fake-api/network.ts', () => ({ latency: () => Promise.resolve() }))

vi.mock('@/fake-api/channels.ts', async (importOriginal) => {
  const original = await importOriginal<typeof import('@/fake-api/channels.ts')>()
  return { ...original, listChannels: vi.fn<typeof original.listChannels>(original.listChannels) }
})

const initialDb = structuredClone(db)

function turnOn(scenario: Scenario) {
  scenarios.add(scenario)
}

function turnOff(scenario: Scenario) {
  scenarios.delete(scenario)
}

// Waits until the list was requested `count` times and the page has taken in the last answer.
async function waitForListRequests(count: number) {
  const { calls, results } = vi.mocked(listChannels).mock
  await vi.waitFor(() => expect(calls).toHaveLength(count))
  await act(async () => {
    await Promise.allSettled(results.map(({ value }) => value))
    // TanStack Query hands results to React on a timer.
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

beforeEach(() => {
  scenarios.clear()
  vi.mocked(listChannels).mockClear()
  Object.assign(db, structuredClone(initialDb))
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
  turnOn('channels.loading-fails')
  const { user } = renderChannels()

  expect(await screen.findByText("Channels couldn't be loaded")).toBeInTheDocument()

  turnOff('channels.loading-fails')
  await user.click(screen.getByRole('button', { name: 'Try again' }))
  expect(await screen.findByText('Garden Hour')).toBeInTheDocument()
})

it('keeps the grid when a reload fails', async () => {
  renderChannels()
  await screen.findByText('Garden Hour')

  turnOn('channels.loading-fails')
  act(() => {
    focusManager.setFocused(false)
    focusManager.setFocused(true)
  })
  await waitForListRequests(2)

  expect(screen.getByText('Garden Hour')).toBeInTheDocument()
  expect(screen.queryByText("Channels couldn't be loaded")).not.toBeInTheDocument()
})

it('toasts when starting listening fails', async () => {
  turnOn('channels.start-listening-fails')
  const { user } = renderChannels()

  await user.click((await findCard('Garden Hour')).getByRole('button', { name: 'Start listening' }))

  expect(await screen.findByText("Couldn't start listening. Try again.")).toBeInTheDocument()
})

it('toasts when stopping listening fails', async () => {
  turnOn('channels.stop-listening-fails')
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
    turnOn('channels.stop-recording-fails')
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
    db.plan.listenerLimit = 5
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
