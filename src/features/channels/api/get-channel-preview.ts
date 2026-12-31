import { queryOptions, useQuery } from '@tanstack/react-query'

import { api } from '@/lib/api-client.ts'
import type { QueryConfig } from '@/lib/react-query.ts'
import type { ChannelPreview } from '@/types/api.ts'

export function getChannelPreview(link: string, signal?: AbortSignal): Promise<ChannelPreview> {
  return api.get<ChannelPreview, ChannelPreview>('/channel-preview', { params: { link }, signal })
}

export function getChannelPreviewQueryOptions(link: string) {
  return queryOptions({
    queryKey: ['channel-preview', link],
    queryFn: ({ signal }) => getChannelPreview(link, signal),
    // Adding or removing a channel changes isInList, so a preview isn't kept once nothing shows it.
    gcTime: 0,
  })
}

type UseChannelPreviewOptions = {
  link: string
  queryConfig?: QueryConfig<typeof getChannelPreviewQueryOptions>
}

export function useChannelPreview({ link, queryConfig }: UseChannelPreviewOptions) {
  return useQuery({ ...getChannelPreviewQueryOptions(link), ...queryConfig })
}
