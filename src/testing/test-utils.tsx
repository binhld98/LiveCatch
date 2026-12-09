import { type QueryClient, useQueryClient } from '@tanstack/react-query'
import { act, render } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useState } from 'react'
import { createMemoryRouter, RouterProvider } from 'react-router'

import { AppProvider } from '@/app/provider.tsx'
import { createAppRoutes } from '@/app/router.tsx'

type TestRouterProps = {
  url: string
  onQueryClient: (queryClient: QueryClient) => void
}

function TestRouter({ url, onQueryClient }: TestRouterProps) {
  const queryClient = useQueryClient()
  onQueryClient(queryClient)
  const [router] = useState(() =>
    createMemoryRouter(createAppRoutes(queryClient), { initialEntries: [url] }),
  )
  return <RouterProvider router={router} />
}

/**
 * Renders the whole app at `url` and waits for nothing: use findBy… for content that loads. `queryClient`
 * is for waiting on requests whose result the page doesn't show.
 */
export function renderApp(url: string) {
  const user = userEvent.setup()
  let queryClient: QueryClient | undefined
  const result = render(
    <AppProvider>
      <TestRouter url={url} onQueryClient={(client) => (queryClient = client)} />
    </AppProvider>,
  )
  if (!queryClient) throw new Error('The app rendered no QueryClientProvider')
  return { ...result, user, queryClient }
}

/** Resizes the jsdom window, so the stubbed matchMedia switches between the phone and desktop layouts. */
export function setViewportWidth(width: number) {
  act(() => {
    window.innerWidth = width
    window.dispatchEvent(new Event('resize'))
  })
}
