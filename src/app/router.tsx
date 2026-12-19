import { useState } from 'react'
import { createBrowserRouter, type RouteObject, RouterProvider } from 'react-router'

import { PageError } from '@/components/errors/page-error.tsx'
import { paths } from '@/config/paths.ts'

import { AccountRoute } from './routes/account.tsx'
import { BillingRoute } from './routes/billing.tsx'
import { ChannelsRoute } from './routes/channels.tsx'
import { ExportsRoute } from './routes/exports.tsx'
import { NotFoundRoute } from './routes/not-found.tsx'
import { NotificationsRoute } from './routes/notifications.tsx'
import { OverviewRoute } from './routes/overview.tsx'
import { RecordingsRoute } from './routes/recordings.tsx'
import { AppRoot, AppRootErrorBoundary } from './routes/root.tsx'

export const appRoutes: RouteObject[] = [
  {
    Component: AppRoot,
    ErrorBoundary: AppRootErrorBoundary,
    children: [
      {
        // A page that throws shows PageError in the content area, so the sidebar and top bar keep working.
        ErrorBoundary: PageError,
        children: [
          { path: paths.overview.path, Component: OverviewRoute },
          { path: paths.channels.path, Component: ChannelsRoute },
          { path: paths.recordings.path, Component: RecordingsRoute },
          { path: paths.exports.path, Component: ExportsRoute },
          { path: paths.notifications.path, Component: NotificationsRoute },
          { path: paths.account.path, Component: AccountRoute },
          { path: paths.billing.path, Component: BillingRoute },
        ],
      },
    ],
  },
  { path: '*', Component: NotFoundRoute },
]

export function AppRouter() {
  const [router] = useState(() =>
    createBrowserRouter(appRoutes, { basename: import.meta.env.BASE_URL }),
  )
  return <RouterProvider router={router} />
}
