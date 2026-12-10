import { screen } from '@testing-library/react'
import type { ComponentProps } from 'react'

import { paths } from '@/config/paths.ts'
import { renderApp } from '@/testing/test-utils.tsx'

const crash = vi.hoisted(() => ({ page: false, layout: false }))

vi.mock('@/app/routes/recordings.tsx', async (importOriginal) => {
  const { RecordingsRoute } = await importOriginal<typeof import('@/app/routes/recordings.tsx')>()
  return {
    RecordingsRoute: () => {
      if (crash.page) throw new Error('The page crashed')
      return <RecordingsRoute />
    },
  }
})

vi.mock('@/components/layouts/top-bar/top-bar.tsx', async (importOriginal) => {
  const { TopBar } =
    await importOriginal<typeof import('@/components/layouts/top-bar/top-bar.tsx')>()
  return {
    TopBar: (props: ComponentProps<typeof TopBar>) => {
      if (crash.layout) throw new Error('The layout crashed')
      return <TopBar {...props} />
    },
  }
})

beforeEach(() => {
  crash.page = false
  crash.layout = false
  // React and the router log each error they catch.
  vi.spyOn(console, 'error').mockImplementation(() => {})
})

describe('a page that throws', () => {
  it('shows PageError inside the layout, and "Try again" renders the page again', async () => {
    crash.page = true
    const { user } = renderApp(paths.recordings.getHref())

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Something went wrong 😟' }),
    ).toBeInTheDocument()
    expect(document.title).toBe('LiveCatch')
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()

    crash.page = false
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Recordings' })).toBeInTheDocument()
    expect(document.title).toBe('Recordings')
  })

  it('clears the error when the user goes to another page', async () => {
    crash.page = true
    const { user } = renderApp(paths.recordings.getHref())

    await user.click(await screen.findByRole('link', { name: 'Go to Overview' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Overview' })).toBeInTheDocument()
  })
})

describe('a layout that throws', () => {
  it('shows AppError as a full page, and "Try again" renders the app again', async () => {
    crash.layout = true
    const { user } = renderApp(paths.channels.getHref())

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Something went wrong 😟' }),
    ).toBeInTheDocument()
    expect(document.title).toBe('LiveCatch')
    expect(screen.queryByRole('navigation', { name: 'Main' })).not.toBeInTheDocument()

    crash.layout = false
    await user.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Channels' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
  })
})
