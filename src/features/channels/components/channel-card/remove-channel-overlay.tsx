import { useRemoveChannel } from '@/features/channels/api/remove-channel.ts'
import type { Channel } from '@/types/api.ts'

import { CardOverlay } from './card-overlay.tsx'

type RemoveChannelOverlayProps = {
  channel: Channel
  onClose: () => void
}

export function RemoveChannelOverlay({ channel, onClose }: RemoveChannelOverlayProps) {
  const removeChannel = useRemoveChannel()
  const description =
    channel.status === 'recording'
      ? 'Its recordings stay until they expire. The recording in progress stops now and keeps what was captured.'
      : 'Its recordings stay until they expire.'

  return (
    <CardOverlay
      title="Remove this channel?"
      description={description}
      confirmLabel="Remove channel"
      busy={removeChannel.isPending}
      onConfirm={() => removeChannel.mutate(channel.id, { onSettled: onClose })}
      onCancel={onClose}
    />
  )
}
