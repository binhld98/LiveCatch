import { type QueryClient, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { createBrowserRouter, type RouteObject, RouterProvider } from 'react-router'

import { AppError } from '@/components/errors/app-error.tsx'
import { RouteError } from '@/components/errors/route-error.tsx'
import { Head } from '@/components/seo/head.tsx'
import { paths } from '@/config/paths.ts'

import { NotFoundRoute } from './routes/not-found.tsx'
import { AppRoot } from './routes/root.tsx'

// Shown in the content area while a deep-linked page's code loads on the first visit.
function PageFallback() {
  return <Head />
}

export function createAppRoutes(queryClient: QueryClient): RouteObject[] {
  return [
    {
      Component: AppRoot,
      ErrorBoundary: AppError,
      children: [
        {
          // A page that throws shows RouteError in the content area, so the sidebar and top bar keep working.
          ErrorBoundary: RouteError,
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
