import { screen, within } from '@testing-library/react'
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

vi.mock('@/components/layouts/app-layout.tsx', async (importOriginal) => {
  const { AppLayout } = await importOriginal<typeof import('@/components/layouts/app-layout.tsx')>()
  return {
    AppLayout: (props: ComponentProps<typeof AppLayout>) => {
      if (crash.layout) throw new Error('The layout crashed')
      return <AppLayout {...props} />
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
  it('shows PageError inside the layout, with no buttons of its own', async () => {
    crash.page = true
    renderApp(paths.recordings.getHref())

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Something went wrong 😟' }),
    ).toBeInTheDocument()
    expect(document.title).toBe('Something went wrong')
    expect(screen.getByRole('navigation')).toBeInTheDocument()
    expect(within(screen.getByRole('main')).queryByRole('button')).not.toBeInTheDocument()
  })

  it('clears the error when the user picks another page from the menu', async () => {
    crash.page = true
    const { user } = renderApp(paths.recordings.getHref())
    await screen.findByRole('heading', { level: 1, name: 'Something went wrong 😟' })

    await user.click(within(screen.getByRole('navigation')).getByRole('link', { name: 'Overview' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Overview' })).toBeInTheDocument()
  })
})

describe('a layout that throws', () => {
  it('shows AppError as a full page with one reload button', async () => {
    crash.layout = true
    renderApp(paths.channels.getHref())

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Something went wrong 😟' }),
    ).toBeInTheDocument()
    expect(document.title).toBe('Something went wrong')
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
    expect(screen.getAllByRole('button').map((button) => button.textContent)).toEqual([
      'Reload page',
    ])
  })
})
