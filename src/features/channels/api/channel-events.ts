import { type QueryClient, useQueryClient } from '@tanstack/react-query'
import { useEffect } from 'react'

import { env } from '@/config/env.ts'
import { getPlanUsageQueryOptions } from '@/lib/plan-usage.ts'
import type { ChannelEvents, ChannelList } from '@/types/api.ts'

import { getChannelListQueryOptions } from './get-channel-list.ts'

// A check moves no card between lists or pages, so every loaded list can take it without a request.
function applyCheck(
  queryClient: QueryClient,
  { channelId, ...check }: ChannelEvents['channelChecked'],
) {
  queryClient.setQueriesData<ChannelList>(
    { queryKey: getChannelListQueryOptions().queryKey },
    (list) =>
      list && {
        ...list,
        items: list.items.map((channel) =>
          channel.id === channelId ? { ...channel, ...check } : channel,
        ),
      },
  )
}

function refetchChannels(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: getChannelListQueryOptions().queryKey })
  void queryClient.invalidateQueries({ queryKey: getPlanUsageQueryOptions().queryKey })
}

/** Keeps the loaded channel lists and the plan card up to date while mounted. */
export function useChannelEvents() {
  const queryClient = useQueryClient()

  useEffect(() => {
    const source = new EventSource(`${env.API_URL}/events`, { withCredentials: true })

    function on<Name extends keyof ChannelEvents>(
      name: Name,
      handle: (data: ChannelEvents[Name]) => void,
    ) {
      source.addEventListener(name, ({ data }: MessageEvent<string>) => handle(JSON.parse(data)))
    }

    // The browser reconnects by itself, but what the server sent meanwhile is lost.
    let wasDropped = false
    source.addEventListener('error', () => {
      wasDropped = true
    })
    source.addEventListener('open', () => {
      if (wasDropped) refetchChannels(queryClient)
      wasDropped = false
    })

    on('channelChecked', (check) => applyCheck(queryClient, check))
    on('channelStatusChanged', () => refetchChannels(queryClient))
    return () => source.close()
  }, [queryClient])
}
