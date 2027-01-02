import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { api } from '@/lib/api-client.ts'
import { i18n } from '@/lib/i18n.ts'
import { getPlanUsageQueryOptions } from '@/lib/plan-usage.ts'
import type { MutationConfig } from '@/lib/react-query.ts'

import { getChannelListQueryOptions } from './get-channel-list.ts'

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
      toast(i18n.t('channels.toast.removeFailed'))
    },
    ...config,
    // Toast stays in useMutation: TanStack skips mutate() callbacks once the removed card unmounts.
    onSuccess: async (...args) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: getChannelListQueryOptions().queryKey }),
        queryClient.invalidateQueries({ queryKey: getPlanUsageQueryOptions().queryKey }),
      ])
      toast(i18n.t('channels.toast.removed'))
      await onSuccess?.(...args)
    },
    mutationFn: removeChannel,
  })
}
