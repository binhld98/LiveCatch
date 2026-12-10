import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { openUpgradeDialog } from '@/features/channels/hooks/use-upgrade-dialog.ts'
import { api } from '@/lib/api-client.ts'
import { getPlanUsageQueryOptions } from '@/lib/plan-usage.ts'
import type { MutationConfig } from '@/lib/react-query.ts'
import type { StartListeningResult } from '@/types/api.ts'

import { getChannelListQueryOptions } from './get-channel-list.ts'

/** A channel already Listening or Recording comes back started and unchanged, never refused. */
export function startListening(channelId: string): Promise<StartListeningResult> {
  return api.post<StartListeningResult, StartListeningResult>(
    `/channels/${channelId}/start-listening`,
  )
}

type UseStartListeningOptions = {
  mutationConfig?: MutationConfig<typeof startListening>
}

export function useStartListening({ mutationConfig }: UseStartListeningOptions = {}) {
  const queryClient = useQueryClient()
  const { onSuccess, ...config } = mutationConfig ?? {}

  return useMutation({
    onError: () => {
      toast("Couldn't start listening. Try again.")
    },
    ...config,
    // Waits for the refetches, so the button stays busy until the card and the plan card show the change.
    // Here, not in mutate(): TanStack skips mutate()'s callbacks once the card has unmounted, but the
    // dialog must still open.
    onSuccess: async (result, ...args) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: getChannelListQueryOptions().queryKey }),
        queryClient.invalidateQueries({ queryKey: getPlanUsageQueryOptions().queryKey }),
      ])
      if (result.status === 'refused') {
        openUpgradeDialog(result.refusalCode)
      }
      await onSuccess?.(result, ...args)
    },
    mutationFn: startListening,
  })
}
