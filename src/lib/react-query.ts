import type { DefaultOptions, UseMutationOptions } from '@tanstack/react-query'

// Stated in full because livecatch.md asks for refetching on mount, focus and reconnect, and no polling.
// Loaders don't wait, so staleTime: 0 causes no double fetch: useQuery joins the request already running.
export const queryConfig = {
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

/** What a request's hook takes on top of its own options, as `useQuery` options minus key and fetcher. */
export type QueryConfig<OptionsFn extends (...args: never[]) => object> = Omit<
  ReturnType<OptionsFn>,
  'queryKey' | 'queryFn'
>

/** A mutation hook's options, typed from its fetcher. */
export type MutationConfig<MutationFn extends AsyncFn> = UseMutationOptions<
  Awaited<ReturnType<MutationFn>>,
  Error,
  Parameters<MutationFn>[0]
>
