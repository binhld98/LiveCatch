import { cn } from 'cn'

import type { Channel } from '@/types/api.ts'

import { ChannelCardDetails } from './channel-card-details.tsx'
import { ChannelCardFooter } from './channel-card-footer.tsx'
import { ChannelCardHeader } from './channel-card-header.tsx'
import { RemoveChannelOverlay } from './remove-channel-overlay.tsx'
import { StopRecordingOverlay } from './stop-recording-overlay.tsx'

export type CardOverlayKind = 'stopRecording' | 'remove'

type ChannelCardProps = {
  channel: Channel
  overlay: CardOverlayKind | null
  onOverlayChange: (overlay: CardOverlayKind | null) => void
}

export function ChannelCard({ channel, overlay, onOverlayChange }: ChannelCardProps) {
  return (
    <article className="relative min-w-0 overflow-hidden rounded-xl border bg-card text-card-foreground">
      {/* Inert under an overlay, so Tab skips the blurred controls. */}
      <div
        inert={overlay !== null}
        className={cn('flex h-full flex-col gap-3 p-4', overlay !== null && 'blur-[3px]')}
      >
        <ChannelCardHeader channel={channel} />
        <ChannelCardDetails channel={channel} />
        <ChannelCardFooter
          channel={channel}
          onStopRecording={() => onOverlayChange('stopRecording')}
          onRemove={() => onOverlayChange('remove')}
        />
      </div>
      {overlay === 'stopRecording' && (
        <StopRecordingOverlay channelId={channel.id} onClose={() => onOverlayChange(null)} />
      )}
      {overlay === 'remove' && (
        <RemoveChannelOverlay channel={channel} onClose={() => onOverlayChange(null)} />
      )}
    </article>
  )
}
