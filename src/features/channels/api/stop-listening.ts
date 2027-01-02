import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { api } from '@/lib/api-client.ts'
import { i18n } from '@/lib/i18n.ts'
import { getPlanUsageQueryOptions } from '@/lib/plan-usage.ts'
import type { MutationConfig } from '@/lib/react-query.ts'
import type { Channel } from '@/types/api.ts'

import { getChannelListQueryOptions } from './get-channel-list.ts'

export function stopListening(channelId: string): Promise<Channel> {
  return api.post<Channel, Channel>(`/channels/${channelId}/stop-listening`)
}

type UseStopListeningOptions = {
  mutationConfig?: MutationConfig<typeof stopListening>
}

export function useStopListening({ mutationConfig }: UseStopListeningOptions = {}) {
  const queryClient = useQueryClient()
  const { onSuccess, ...config } = mutationConfig ?? {}

  return useMutation({
    onError: () => {
      toast(i18n.t('channels.toast.stopListeningFailed'))
    },
    ...config,
    onSuccess: async (...args) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: getChannelListQueryOptions().queryKey }),
        queryClient.invalidateQueries({ queryKey: getPlanUsageQueryOptions().queryKey }),
      ])
      await onSuccess?.(...args)
    },
    mutationFn: stopListening,
  })
}
