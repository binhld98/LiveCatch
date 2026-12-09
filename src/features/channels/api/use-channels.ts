import { queryOptions, useQuery } from '@tanstack/react-query'

import { listChannels } from '@/fake-api/channels.ts'

export function channelListQueryOptions() {
  return queryOptions({
    queryKey: ['channels'],
    queryFn: () => listChannels(),
  })
}

export function useChannels() {
  return useQuery(channelListQueryOptions())
}
