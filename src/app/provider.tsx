import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { type ReactNode, useState } from 'react'
import { I18nextProvider } from 'react-i18next'

import { AppError } from '@/components/errors/app-error.tsx'
import { ErrorBoundary } from '@/components/errors/error-boundary.tsx'
import { Toaster } from '@/components/ui/sonner.tsx'
import { TooltipProvider } from '@/components/ui/tooltip.tsx'
import { i18n } from '@/lib/i18n.ts'
import { queryClientDefaults } from '@/lib/react-query.ts'
import { ThemeProvider } from '@/stores/theme.tsx'

type AppProviderProps = {
  children: ReactNode
}

export function AppProvider({ children }: AppProviderProps) {
  // One client per mount, so each test gets a fresh cache.
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: queryClientDefaults,
      }),
  )

  return (
    <I18nextProvider i18n={i18n}>
      <ThemeProvider>
        <ErrorBoundary fallback={<AppError />}>
          <QueryClientProvider client={queryClient}>
            <TooltipProvider>{children}</TooltipProvider>
            <Toaster position="top-center" />
            <ReactQueryDevtools />
          </QueryClientProvider>
        </ErrorBoundary>
      </ThemeProvider>
    </I18nextProvider>
  )
}
