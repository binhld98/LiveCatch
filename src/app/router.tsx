import { type QueryClient, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { createBrowserRouter, type RouteObject, RouterProvider } from 'react-router'

import { Head } from '@/components/seo/head.tsx'
import { paths } from '@/config/paths.ts'

import { PageError } from './page-error.tsx'
import { AppRoot, ErrorBoundary as AppRootErrorBoundary } from './routes/app-root.tsx'
import { NotFoundRoute } from './routes/not-found.tsx'

// Shown in the content area while a deep-linked page's code loads on the first visit.
function PageFallback() {
  return <Head />
}

/** The app's routes. The shell loads eagerly, and each page loads its code on first visit. Loaders fill queryClient. */
export function createAppRoutes(queryClient: QueryClient): RouteObject[] {
  return [
    {
      Component: AppRoot,
      ErrorBoundary: AppRootErrorBoundary,
      children: [
        {
          // A page that throws shows PageError in the content area, so the sidebar and top bar keep working.
          ErrorBoundary: PageError,
          HydrateFallback: PageFallback,
          children: [
            {
              path: paths.overview.path,
              lazy: async () => ({
                Component: (await import('./routes/overview.tsx')).OverviewRoute,
              }),
            },
            {
              path: paths.channels.path,
              lazy: async () => {
                const { ChannelsRoute, clientLoader } = await import('./routes/channels.tsx')
                return { Component: ChannelsRoute, loader: clientLoader(queryClient) }
              },
            },
            {
              path: paths.recordings.path,
              lazy: async () => ({
                Component: (await import('./routes/recordings.tsx')).RecordingsRoute,
              }),
            },
            {
              path: paths.exports.path,
              lazy: async () => ({
                Component: (await import('./routes/exports.tsx')).ExportsRoute,
              }),
            },
            {
              path: paths.notifications.path,
              lazy: async () => ({
                Component: (await import('./routes/notifications.tsx')).NotificationsRoute,
              }),
            },
            {
              path: paths.account.path,
              lazy: async () => ({
                Component: (await import('./routes/account.tsx')).AccountRoute,
              }),
            },
            {
              path: paths.billing.path,
              lazy: async () => ({
                Component: (await import('./routes/billing.tsx')).BillingRoute,
              }),
            },
          ],
        },
      ],
    },
    // A full page outside the app layout.
    { path: '*', Component: NotFoundRoute },
  ]
}

export function AppRouter() {
  const queryClient = useQueryClient()
  const [router] = useState(() =>
    createBrowserRouter(createAppRoutes(queryClient), { basename: import.meta.env.BASE_URL }),
  )
  return <RouterProvider router={router} />
}
