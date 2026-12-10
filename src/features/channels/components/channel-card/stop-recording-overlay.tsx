import { useStopRecording } from '@/features/channels/api/stop-recording.ts'

import { CardOverlay } from './card-overlay.tsx'

type StopRecordingOverlayProps = {
  channelId: string
  onClose: () => void
}

export function StopRecordingOverlay({ channelId, onClose }: StopRecordingOverlayProps) {
  const stopRecording = useStopRecording()

  return (
    <CardOverlay
      title="Stop recording?"
      description="The recording stops now and keeps what was captured. Listening stops too, so later broadcasts aren't recorded until you start listening again."
      confirmLabel="Stop recording"
      busy={stopRecording.isPending}
      onConfirm={() => stopRecording.mutate(channelId, { onSettled: onClose })}
      onCancel={onClose}
    />
  )
}
