import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'

import { api } from '@/lib/api-client.ts'
import { getPlanUsageQueryOptions } from '@/lib/plan-usage.ts'
import type { MutationConfig } from '@/lib/react-query.ts'
import type { Channel } from '@/types/api.ts'

import { getChannelListQueryOptions } from './get-channel-list.ts'

/** Ends the recording, keeping what was captured, and stops listening. Any other channel just ends Stopped. */
export function stopRecording(channelId: string): Promise<Channel> {
  return api.post<Channel, Channel>(`/channels/${channelId}/stop-recording`)
}

type UseStopRecordingOptions = {
  mutationConfig?: MutationConfig<typeof stopRecording>
}

export function useStopRecording({ mutationConfig }: UseStopRecordingOptions = {}) {
  const queryClient = useQueryClient()
  const { onSuccess, ...config } = mutationConfig ?? {}

  return useMutation({
    onError: () => {
      toast("Couldn't stop recording. Try again.")
    },
    ...config,
    // Waits for the refetches, so the button stays busy until the card and the plan card show the change.
    onSuccess: async (...args) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: getChannelListQueryOptions().queryKey }),
        queryClient.invalidateQueries({ queryKey: getPlanUsageQueryOptions().queryKey }),
      ])
      await onSuccess?.(...args)
    },
    mutationFn: stopRecording,
  })
}
