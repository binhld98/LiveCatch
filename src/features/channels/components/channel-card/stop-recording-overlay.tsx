import { useTranslation } from 'react-i18next'

import { useStopRecording } from '@/features/channels/api/stop-recording.ts'

import { CardOverlay } from './card-overlay.tsx'

type StopRecordingOverlayProps = {
  channelId: string
  onClose: () => void
}

export function StopRecordingOverlay({ channelId, onClose }: StopRecordingOverlayProps) {
  const { t } = useTranslation()
  const stopRecording = useStopRecording()

  return (
    <CardOverlay
      title={t('channels.card.stopRecordingTitle')}
      description={t('channels.card.stopRecordingBody')}
      confirmLabel={t('channels.actions.stopRecording')}
      busy={stopRecording.isPending}
      onConfirm={() => stopRecording.mutate(channelId, { onSettled: onClose })}
      onCancel={onClose}
    />
  )
}
