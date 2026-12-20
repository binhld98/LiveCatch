import { ContentLayout } from '@/components/layouts/content-layout.tsx'
import { AddChannel } from '@/features/channels/components/add-channel/add-channel.tsx'
import { Channels } from '@/features/channels/components/channels.tsx'

export function ChannelsRoute() {
  return (
    <ContentLayout
      title="Channels"
      description="Add channels and choose which ones to listen to."
      actions={<AddChannel />}
    >
      <Channels />
    </ContentLayout>
  )
}
