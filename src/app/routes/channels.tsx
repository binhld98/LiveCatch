import { ContentLayout } from '@/components/layouts/content-layout.tsx'
import { Channels } from '@/features/channels/components/channels.tsx'
import { UpgradeDialog } from '@/features/channels/components/upgrade-dialog.tsx'

export function ChannelsRoute() {
  return (
    <ContentLayout title="Channels" description="Add channels and choose which ones to listen to.">
      <Channels />
      <UpgradeDialog />
    </ContentLayout>
  )
}
