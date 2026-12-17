import { Outlet, useLocation, useNavigate } from 'react-router'

import { AppError } from '@/components/errors/app-error.tsx'
import { AppLayout } from '@/components/layouts/app-layout.tsx'

export function AppRoot() {
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  )
}

export function AppRootErrorBoundary() {
  const navigate = useNavigate()
  const { pathname, search, hash, state } = useLocation()

  // The router clears a route's error on any new location, including the same URL again.
  return (
    <AppError onRetry={() => void navigate({ pathname, search, hash }, { replace: true, state })} />
  )
}
