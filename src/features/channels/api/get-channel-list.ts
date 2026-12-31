import { queryOptions, useQuery } from '@tanstack/react-query'

import { api } from '@/lib/api-client.ts'
import type { QueryConfig } from '@/lib/react-query.ts'
import type { ChannelList, ChannelListRequest } from '@/types/api.ts'

export function getChannelList(request: ChannelListRequest = {}): Promise<ChannelList> {
  return api.get<ChannelList, ChannelList>('/channels', { params: request })
}

const pollInterval = 60_000

/** Without a request, the key also matches every search and page, so invalidating it refreshes them all. */
export function getChannelListQueryOptions(request: ChannelListRequest = {}) {
  return queryOptions({
    queryKey: ['channels', request],
    queryFn: () => getChannelList(request),
    // Drops inactive pages and filters so navigating back never flashes stale shifted cards.
    gcTime: 0,
    // Skips polling after a failed first load so the error screen doesn't flash back to placeholders.
    refetchInterval: ({ state }) => (state.data ? pollInterval : false),
  })
}

type UseChannelListOptions = {
  request?: ChannelListRequest
  queryConfig?: QueryConfig<typeof getChannelListQueryOptions>
}

export function useChannelList({ request, queryConfig }: UseChannelListOptions = {}) {
  return useQuery({ ...getChannelListQueryOptions(request), ...queryConfig })
}
