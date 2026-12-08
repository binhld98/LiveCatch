import { useState } from 'react'

import type { Channel } from '../api/channel.ts'
import { ChannelCard, type CardOverlayKind } from './channel-card/channel-card.tsx'

type ChannelGridProps = {
  channels: Channel[]
}

// Columns at least 290px wide, up to 4, with equal row heights. Shared by the grid and its placeholders.
export function ChannelGrid({ channels }: ChannelGridProps) {
  // One overlay at a time across the grid: opening another closes the first.
  const [openOverlay, setOpenOverlay] = useState<{
    channelId: string
    kind: CardOverlayKind
  } | null>(null)

  return (
    <div className="grid auto-rows-fr grid-cols-[repeat(auto-fill,minmax(max(min(290px,100%),calc((100%-3rem)/4)),1fr))] gap-4">
      {channels.map((channel) => (
        <ChannelCard
          key={channel.id}
          channel={channel}
          overlay={openOverlay?.channelId === channel.id ? openOverlay.kind : null}
          onOverlayChange={(kind) => setOpenOverlay(kind && { channelId: channel.id, kind })}
        />
      ))}
    </div>
  )
}
