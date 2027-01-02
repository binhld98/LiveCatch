import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { api } from '@/lib/api-client.ts'
import { i18n } from '@/lib/i18n.ts'
import { getPlanUsageQueryOptions } from '@/lib/plan-usage.ts'
import type { MutationConfig } from '@/lib/react-query.ts'
import type { AddChannelRequest, AddChannelResult } from '@/types/api.ts'

import { getChannelListQueryOptions } from './get-channel-list.ts'

export function addChannel(request: AddChannelRequest): Promise<AddChannelResult> {
  return api.post<AddChannelResult, AddChannelResult>('/channels', request)
}

type UseAddChannelOptions = {
  mutationConfig?: MutationConfig<typeof addChannel>
}

/** Has no error toast: the form that sends it shows the failure. */
export function useAddChannel({ mutationConfig }: UseAddChannelOptions = {}) {
  const queryClient = useQueryClient()
  const { onSuccess, ...config } = mutationConfig ?? {}

  return useMutation({
    ...config,
    onSuccess: async (result, ...args) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: getChannelListQueryOptions().queryKey }),
        queryClient.invalidateQueries({ queryKey: getPlanUsageQueryOptions().queryKey }),
      ])
      toast(
        i18n.t(result.refusalCode ? 'channels.toast.addedNotListening' : 'channels.toast.added'),
      )
      await onSuccess?.(result, ...args)
    },
    mutationFn: addChannel,
  })
}
