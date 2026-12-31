import type { DefaultOptions, UseMutationOptions } from '@tanstack/react-query'

export const queryClientDefaults = {
  queries: {
    retry: false,
    staleTime: 0,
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
