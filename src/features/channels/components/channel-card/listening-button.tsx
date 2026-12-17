import { Button } from '@/components/ui/button.tsx'
import { Spinner } from '@/components/ui/spinner.tsx'
import { useStartListening } from '@/features/channels/api/start-listening.ts'
import { useStopListening } from '@/features/channels/api/stop-listening.ts'
import type { Channel } from '@/types/api.ts'

const looks = {
  stopped: { text: 'Start listening', variant: 'default' },
  listening: { text: 'Stop listening', variant: 'outline' },
  recording: { text: 'Stop recording', variant: 'destructive' },
} as const

type ListeningButtonProps = {
  channel: Channel
  /** Opens the card's overlay, which asks before stopping. */
  onStopRecording: () => void
}

export function ListeningButton({ channel, onStopRecording }: ListeningButtonProps) {
  const start = useStartListening()
  const stop = useStopListening()
  const busy = start.isPending || stop.isPending
  const { text, variant } = looks[channel.status]

  function handleClick() {
    switch (channel.status) {
      case 'stopped':
        start.mutate(channel.id)
        break
      case 'listening':
        stop.mutate(channel.id)
        break
      case 'recording':
        onStopRecording()
        break
    }
  }

  return (
    <Button variant={variant} className="h-10 w-full" disabled={busy} onClick={handleClick}>
      {busy && <Spinner />}
      {text}
    </Button>
  )
}
