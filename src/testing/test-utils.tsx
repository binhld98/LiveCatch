import { useQueryClient } from '@tanstack/react-query'
import { act, render } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useState } from 'react'
import { createMemoryRouter, RouterProvider } from 'react-router'

import { AppProvider } from '@/app/provider.tsx'
import { createAppRoutes } from '@/app/router.tsx'

type TestRouterProps = {
  url: string
}

// Built once from the provider's client, as AppRouter does, but in memory.
function TestRouter({ url }: TestRouterProps) {
  const queryClient = useQueryClient()
  const [router] = useState(() =>
    createMemoryRouter(createAppRoutes(queryClient), { initialEntries: [url] }),
  )
  return <RouterProvider router={router} />
}

/** Renders the whole app at `url` and waits for nothing: use findBy… for content that loads. */
export function renderApp(url: string) {
  const user = userEvent.setup()
  const result = render(
    <AppProvider>
      <TestRouter url={url} />
    </AppProvider>,
  )
  return { ...result, user }
}

/** Resizes the jsdom window, so the stubbed matchMedia switches between the phone and desktop layouts. */
export function setViewportWidth(width: number) {
  act(() => {
    window.innerWidth = width
    window.dispatchEvent(new Event('resize'))
  })
}
