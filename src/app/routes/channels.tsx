import { useTranslation } from 'react-i18next'

import { ContentLayout } from '@/components/layouts/content-layout.tsx'
import { AddChannel } from '@/features/channels/components/add-channel/add-channel.tsx'
import { Channels } from '@/features/channels/components/channels.tsx'

export function ChannelsRoute() {
  const { t } = useTranslation()

  return (
    <ContentLayout
      title={t('shared.nav.channels')}
      description={t('channels.page.description')}
      actions={<AddChannel />}
    >
      <Channels />
    </ContentLayout>
  )
}
