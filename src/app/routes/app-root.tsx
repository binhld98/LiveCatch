import { Outlet, useLocation, useNavigate } from 'react-router'

import { AppError } from '../app-error.tsx'
import { AppLayout } from '../layouts/app-layout.tsx'

export function AppRoot() {
  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  )
}

/** Shown when the layout itself throws. */
export function ErrorBoundary() {
  const navigate = useNavigate()
  const { pathname, search, hash, state } = useLocation()

  // The router clears a route's error on any new location, including the same URL again.
  return (
    <AppError onRetry={() => void navigate({ pathname, search, hash }, { replace: true, state })} />
  )
}
