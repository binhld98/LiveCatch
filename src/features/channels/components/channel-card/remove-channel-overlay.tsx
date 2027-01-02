import { useTranslation } from 'react-i18next'

import { useRemoveChannel } from '@/features/channels/api/remove-channel.ts'
import type { Channel } from '@/types/api.ts'

import { CardOverlay } from './card-overlay.tsx'

type RemoveChannelOverlayProps = {
  channel: Channel
  onClose: () => void
}

export function RemoveChannelOverlay({ channel, onClose }: RemoveChannelOverlayProps) {
  const { t } = useTranslation()
  const removeChannel = useRemoveChannel()
  const description =
    channel.status === 'recording'
      ? t('channels.card.removeRecordingBody')
      : t('channels.card.removeBody')

  return (
    <CardOverlay
      title={t('channels.card.removeTitle')}
      description={description}
      confirmLabel={t('channels.card.removeConfirm')}
      busy={removeChannel.isPending}
      onConfirm={() => removeChannel.mutate(channel.id, { onSettled: onClose })}
      onCancel={onClose}
    />
  )
}
