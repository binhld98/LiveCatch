import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { type ReactNode, useState } from 'react'

import { Toaster } from '@/components/ui/sonner.tsx'
import { TooltipProvider } from '@/components/ui/tooltip.tsx'

import { AppError } from './app-error.tsx'
import { ErrorBoundary } from './error-boundary.tsx'

type AppProviderProps = {
  children: ReactNode
}

export function AppProvider({ children }: AppProviderProps) {
  // One client per mount, so each test gets a fresh cache. The defaults already refetch on window focus
  // and never poll, as livecatch.md asks.
  const [queryClient] = useState(() => new QueryClient())

  return (
    // The last resort, for crashes outside the router.
    <ErrorBoundary fallback={(reset) => <AppError onRetry={reset} />}>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>{children}</TooltipProvider>
        {/* Light until the app has a theme switch: with no ThemeProvider, the Toaster would follow the OS. */}
        <Toaster theme="light" position="top-center" />
        {/* Renders nothing outside development. */}
        <ReactQueryDevtools />
      </QueryClientProvider>
    </ErrorBoundary>
  )
}
