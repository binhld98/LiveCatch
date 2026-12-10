import { Outlet, useLocation, useNavigate } from 'react-router'

import { NotificationsMenu } from '@/app/menus/notifications-menu.tsx'
import { UserMenu } from '@/app/menus/user-menu.tsx'
import { AppError } from '@/components/errors/app-error.tsx'
import { AppLayout } from '@/components/layouts/app-layout.tsx'

export function AppRoot() {
  return (
    <AppLayout notifications={<NotificationsMenu />} userMenu={<UserMenu />}>
      <Outlet />
    </AppLayout>
  )
}

export function ErrorBoundary() {
  const navigate = useNavigate()
  const { pathname, search, hash, state } = useLocation()

  // The router clears a route's error on any new location, including the same URL again.
  return (
    <AppError onRetry={() => void navigate({ pathname, search, hash }, { replace: true, state })} />
  )
}
