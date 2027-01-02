import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { api } from '@/lib/api-client.ts'
import { i18n } from '@/lib/i18n.ts'
import { getPlanUsageQueryOptions } from '@/lib/plan-usage.ts'
import type { MutationConfig } from '@/lib/react-query.ts'
import { openUpgradeDialog } from '@/stores/upgrade-dialog.ts'
import type { StartListeningResult } from '@/types/api.ts'

import { getChannelListQueryOptions } from './get-channel-list.ts'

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
      toast(i18n.t('channels.toast.startListeningFailed'))
    },
    ...config,
    // Dialog opens in useMutation: TanStack skips mutate() callbacks once the card unmounts.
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
