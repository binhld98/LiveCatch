import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { api } from '@/lib/api-client.ts'
import { getPlanUsageQueryOptions } from '@/lib/plan-usage.ts'
import type { MutationConfig } from '@/lib/react-query.ts'

import { getChannelListQueryOptions } from './get-channel-list.ts'

/** Stops any listening or recording first, keeping what was captured. The channel's recordings stay. */
export function removeChannel(channelId: string): Promise<void> {
  return api.delete<void, void>(`/channels/${channelId}`)
}

type UseRemoveChannelOptions = {
  mutationConfig?: MutationConfig<typeof removeChannel>
}

export function useRemoveChannel({ mutationConfig }: UseRemoveChannelOptions = {}) {
  const queryClient = useQueryClient()
  const { onSuccess, ...config } = mutationConfig ?? {}

  return useMutation({
    onError: () => {
      toast("Couldn't remove the channel. Try again.")
    },
    ...config,
    // Waits for the refetches, so the overlay stays busy until the card leaves the grid. The toast is here,
    // not in mutate(): TanStack skips mutate()'s callbacks once the removed card has unmounted.
    onSuccess: async (...args) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: getChannelListQueryOptions().queryKey }),
        queryClient.invalidateQueries({ queryKey: getPlanUsageQueryOptions().queryKey }),
      ])
      toast('Channel removed')
      await onSuccess?.(...args)
    },
    mutationFn: removeChannel,
  })
}
