import { act, render } from '@testing-library/react'
import { userEvent } from '@testing-library/user-event'
import { useState } from 'react'
import { createMemoryRouter, RouterProvider } from 'react-router'

import { AppProvider } from '@/app/provider.tsx'
import { appRoutes } from '@/app/router.tsx'

type TestRouterProps = {
  url: string
}

function TestRouter({ url }: TestRouterProps) {
  const [router] = useState(() => createMemoryRouter(appRoutes, { initialEntries: [url] }))
  return <RouterProvider router={router} />
}

export function renderApp(url: string) {
  const user = userEvent.setup()
  const result = render(
    <AppProvider>
      <TestRouter url={url} />
    </AppProvider>,
  )
  return { ...result, user }
}

export function setViewportWidth(width: number) {
  act(() => {
    window.innerWidth = width
    window.dispatchEvent(new Event('resize'))
  })
}
