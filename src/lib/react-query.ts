import type { DefaultOptions, UseMutationOptions } from '@tanstack/react-query'

// Stated in full because livecatch.md asks for refetching on mount, focus and reconnect, and no polling.
// Loaders don't wait, so staleTime: 0 causes no double fetch: useQuery joins the request already running.
export const queryClientDefaults = {
  queries: {
    retry: false,
    staleTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  },
  mutations: {
    retry: false,
  },
} satisfies DefaultOptions

type AsyncFn = (...args: never[]) => Promise<unknown>

export type QueryConfig<OptionsFn extends (...args: never[]) => object> = Omit<
  ReturnType<OptionsFn>,
  'queryKey' | 'queryFn'
>

export type MutationConfig<MutationFn extends AsyncFn> = UseMutationOptions<
  Awaited<ReturnType<MutationFn>>,
  Error,
  Parameters<MutationFn>[0]
>
