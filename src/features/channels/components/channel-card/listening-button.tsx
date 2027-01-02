import { cn } from 'cn'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button.tsx'
import { Spinner } from '@/components/ui/spinner.tsx'
import { useStartListening } from '@/features/channels/api/start-listening.ts'
import { useStopListening } from '@/features/channels/api/stop-listening.ts'
import type { Channel } from '@/types/api.ts'

const looks = {
  stopped: { action: 'startListening', variant: 'default' },
  listening: { action: 'stopListening', variant: 'outline' },
  recording: { action: 'stopRecording', variant: 'destructive' },
} as const

type ListeningButtonProps = {
  channel: Channel
  onStopRecording: () => void
}

export function ListeningButton({ channel, onStopRecording }: ListeningButtonProps) {
  const { t } = useTranslation()
  const start = useStartListening()
  const stop = useStopListening()
  const busy = start.isPending || stop.isPending
  const { action, variant } = looks[channel.status]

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
    <Button
      variant={variant}
      className="relative h-10 w-full"
      disabled={busy}
      onClick={handleClick}
    >
      {busy && <Spinner className="absolute" />}
      <span className={cn(busy && 'opacity-0')}>{t(`channels.actions.${action}`)}</span>
    </Button>
  )
}
