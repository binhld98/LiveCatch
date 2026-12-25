import { queryOptions, useQuery } from '@tanstack/react-query'

import { api } from '@/lib/api-client.ts'
import type { QueryConfig } from '@/lib/react-query.ts'
import type { ChannelFilters, ChannelList } from '@/types/api.ts'

/** Newest added first. */
export function getChannelList(filters: ChannelFilters = {}): Promise<ChannelList> {
  return api.get<ChannelList, ChannelList>('/channels', { params: filters })
}

/** Without filters, the key also matches every filtered list, so invalidating it refreshes them all. */
export function getChannelListQueryOptions(filters: ChannelFilters = {}) {
  return queryOptions({
    queryKey: ['channels', filters],
    queryFn: () => getChannelList(filters),
  })
}

type UseChannelListOptions = {
  filters?: ChannelFilters
  queryConfig?: QueryConfig<typeof getChannelListQueryOptions>
}

export function useChannelList({ filters, queryConfig }: UseChannelListOptions = {}) {
  return useQuery({ ...getChannelListQueryOptions(filters), ...queryConfig })
}
