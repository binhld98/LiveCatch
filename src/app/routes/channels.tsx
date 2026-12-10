import { noop, type QueryClient } from '@tanstack/react-query'

import { ContentLayout } from '@/components/layouts/content-layout.tsx'
import { getChannelListQueryOptions } from '@/features/channels/api/get-channel-list.ts'
import { Channels } from '@/features/channels/components/channels.tsx'
import { UpgradeDialog } from '@/features/channels/components/upgrade-dialog.tsx'

/** Starts loading the channels without waiting, so the page shows its placeholders until they arrive. */
export function clientLoader(queryClient: QueryClient) {
  return () => {
    void queryClient.query(getChannelListQueryOptions()).catch(noop)
    return null
  }
}

export function ChannelsRoute() {
  return (
    <ContentLayout title="Channels" description="Add channels and choose which ones to listen to.">
      <Channels />
      <UpgradeDialog />
    </ContentLayout>
  )
}
