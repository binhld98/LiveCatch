import type { LucideIcon } from 'lucide-react'
import { ClockIcon, InfoIcon, RadioIcon } from 'lucide-react'
import type { ReactNode } from 'react'

import { Badge } from '@/components/ui/badge.tsx'
import { useMinuteClock } from '@/features/channels/hooks/use-minute-clock.ts'
import { checkedAgo } from '@/features/channels/utils/last-checked.ts'
import type { Channel, LiveStatus, StopReason } from '@/types/api.ts'

const dash = <span className="text-muted-foreground">—</span>

const stopReasonText: Record<StopReason, string> = {
  hoursRanOut: 'Recording hours ran out',
  trialEnded: 'Your trial ended',
  planEnded: 'Your plan ended',
  planChanged: 'Your plan changed',
}

type DetailLineProps = {
  // Read by screen readers in place of the icon.
  label: string
  icon: LucideIcon
  children: ReactNode
}

function DetailLine({ label, icon: Icon, children }: DetailLineProps) {
  return (
    <div className="flex h-5.5 items-center gap-2">
      <dt className="flex shrink-0 items-center">
        <Icon aria-hidden="true" className="size-4 text-muted-foreground" />
        <span className="sr-only">{label}</span>
      </dt>
      <dd className="flex min-w-0 flex-1 items-center gap-2">{children}</dd>
    </div>
  )
}

type ChannelCardDetailsProps = {
  channel: Channel
}

export function ChannelCardDetails({ channel }: ChannelCardDetailsProps) {
  const { lastCheckedAt, liveStatus, broadcastTitle, stopReason } = channel

  return (
    <dl className="flex flex-col gap-2 rounded-lg border px-3 py-2.5 text-sm">
      <DetailLine label="Last checked" icon={ClockIcon}>
        <span className="flex min-w-0 flex-1 text-muted-foreground">
          {lastCheckedAt === null ? dash : <LastChecked lastCheckedAt={lastCheckedAt} />}
        </span>
        {liveStatus !== null && <LiveStatusBadge liveStatus={liveStatus} />}
      </DetailLine>
      <DetailLine label="Broadcast title" icon={RadioIcon}>
        {broadcastTitle === null ? (
          dash
        ) : (
          <span className="min-w-0 truncate">{broadcastTitle}</span>
        )}
      </DetailLine>
      <DetailLine label="System message" icon={InfoIcon}>
        {stopReason === null ? (
          dash
        ) : (
          <span className="min-w-0 truncate">{stopReasonText[stopReason]}</span>
        )}
      </DetailLine>
    </dl>
  )
}

type LastCheckedProps = {
  lastCheckedAt: string
}

// Its own component, so the minute clock re-renders only this text, not the card.
function LastChecked({ lastCheckedAt }: LastCheckedProps) {
  const now = useMinuteClock()

  return (
    <time dateTime={lastCheckedAt} className="min-w-0 truncate">
      {checkedAgo(lastCheckedAt, now)}
    </time>
  )
}

type LiveStatusBadgeProps = {
  liveStatus: LiveStatus
}

function LiveStatusBadge({ liveStatus }: LiveStatusBadgeProps) {
  switch (liveStatus) {
    case 'live':
      return <Badge>Live</Badge>
    case 'notLive':
      return <Badge variant="outline">Not live</Badge>
    case 'unknown':
      return (
        <Badge variant="outline" className="border-dashed border-muted-foreground/50">
          Unknown
        </Badge>
      )
  }
}
