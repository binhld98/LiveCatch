import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { api } from '@/lib/api-client.ts'
import { getPlanUsageQueryOptions } from '@/lib/plan-usage.ts'
import type { MutationConfig } from '@/lib/react-query.ts'
import type { AddChannelRequest, AddChannelResult } from '@/types/api.ts'

import { getChannelListQueryOptions } from './get-channel-list.ts'

/** The channel is added even when the plan refuses to listen to it. Fails with 409 when it's already in the list. */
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
    // Waits for the refetches, so the dialog stays busy until the new card is in the grid behind it.
    onSuccess: async (result, ...args) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: getChannelListQueryOptions().queryKey }),
        queryClient.invalidateQueries({ queryKey: getPlanUsageQueryOptions().queryKey }),
      ])
      toast(result.refusalCode ? "Channel added. Listening couldn't start." : 'Channel added')
      await onSuccess?.(result, ...args)
    },
    mutationFn: addChannel,
  })
}
