import { ContentLayout } from '@/components/layouts/content-layout.tsx'
import { Channels } from '@/features/channels/components/channels.tsx'

export function ChannelsRoute() {
  return (
    <ContentLayout title="Channels" description="Add channels and choose which ones to listen to.">
      <Channels />
    </ContentLayout>
  )
}
