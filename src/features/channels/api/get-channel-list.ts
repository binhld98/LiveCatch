import { queryOptions, useQuery } from '@tanstack/react-query'

import { listChannels } from '@/fake-api/channels.ts'
import type { QueryConfig } from '@/lib/react-query.ts'
import type { ChannelList } from '@/types/api.ts'

/** Newest added first. */
export function getChannelList(): Promise<ChannelList> {
  return listChannels()
}

export function getChannelListQueryOptions() {
  return queryOptions({
    queryKey: ['channels'],
    queryFn: getChannelList,
  })
}

type UseChannelListOptions = {
  queryConfig?: QueryConfig<typeof getChannelListQueryOptions>
}

export function useChannelList({ queryConfig }: UseChannelListOptions = {}) {
  return useQuery({ ...getChannelListQueryOptions(), ...queryConfig })
}
