import { MutationCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { type ReactNode, useState } from 'react'
import { toast } from 'sonner'

import { AppError } from '@/components/errors/app-error.tsx'
import { ErrorBoundary } from '@/components/errors/error-boundary.tsx'
import { Toaster } from '@/components/ui/sonner.tsx'
import { TooltipProvider } from '@/components/ui/tooltip.tsx'
import { queryClientDefaults } from '@/lib/react-query.ts'

type AppProviderProps = {
  children: ReactNode
}

export function AppProvider({ children }: AppProviderProps) {
  // One client per mount, so each test gets a fresh cache.
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: queryClientDefaults,
        mutationCache: new MutationCache({
          // A mutation's own onError names what failed; this only catches one that forgot to.
          onError: (_error, _variables, _onMutateResult, mutation) => {
            if (!mutation.options.onError) {
              toast('Something went wrong. Try again.')
            }
          },
        }),
      }),
  )

  return (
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
