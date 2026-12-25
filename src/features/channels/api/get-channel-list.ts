import { queryOptions, useQuery } from '@tanstack/react-query'

import { api } from '@/lib/api-client.ts'
import type { QueryConfig } from '@/lib/react-query.ts'
import type { ChannelListRequest, ChannelList } from '@/types/api.ts'

/** Newest added first. */
export function getChannelList(request: ChannelListRequest = {}): Promise<ChannelList> {
  return api.get<ChannelList, ChannelList>('/channels', { params: request })
}

/** Without a request, the key also matches every search and page, so invalidating it refreshes them all. */
export function getChannelListQueryOptions(request: ChannelListRequest = {}) {
  return queryOptions({
    queryKey: ['channels', request],
    queryFn: () => getChannelList(request),
  })
}

type UseChannelListOptions = {
  request?: ChannelListRequest
  queryConfig?: QueryConfig<typeof getChannelListQueryOptions>
}

export function useChannelList({ request, queryConfig }: UseChannelListOptions = {}) {
  return useQuery({ ...getChannelListQueryOptions(request), ...queryConfig })
}
