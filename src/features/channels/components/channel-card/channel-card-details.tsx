import type { LucideIcon } from 'lucide-react'
import { ClockIcon, InfoIcon, RadioIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { Badge } from '@/components/ui/badge.tsx'
import { useMinuteClock } from '@/features/channels/hooks/use-minute-clock.ts'
import { lastChecked } from '@/features/channels/utils/last-checked.ts'
import type { Channel, LiveStatus } from '@/types/api.ts'

const dash = <span className="text-muted-foreground">—</span>

type DetailLineProps = {
  icon: LucideIcon
  children: ReactNode
}

function DetailLine({ icon: Icon, children }: DetailLineProps) {
  return (
    <div className="flex h-5.5 items-center gap-2">
      <dt className="flex shrink-0 items-center">
        <Icon className="size-4 text-muted-foreground" />
      </dt>
      <dd className="flex min-w-0 flex-1 items-center gap-2">{children}</dd>
    </div>
  )
}

type ChannelCardDetailsProps = {
  channel: Channel
}

export function ChannelCardDetails({ channel }: ChannelCardDetailsProps) {
  const { t } = useTranslation()
  const { lastCheckedAt, liveStatus, broadcastTitle, stopReason } = channel

  return (
    <dl className="flex flex-col gap-2 rounded-lg border px-3 py-2.5 text-sm">
      <DetailLine icon={ClockIcon}>
        <span className="flex min-w-0 flex-1 text-muted-foreground">
          {lastCheckedAt === null ? dash : <LastChecked lastCheckedAt={lastCheckedAt} />}
        </span>
        {liveStatus !== null && <LiveStatusBadge liveStatus={liveStatus} />}
      </DetailLine>
      <DetailLine icon={RadioIcon}>
        {broadcastTitle === null ? (
          dash
        ) : (
          <span className="min-w-0 truncate">{broadcastTitle}</span>
        )}
      </DetailLine>
      <DetailLine icon={InfoIcon}>
        {stopReason === null ? (
          dash
        ) : (
          <span className="min-w-0 truncate">{t(`channels.stopReason.${stopReason}`)}</span>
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
  const { t } = useTranslation()
  const now = useMinuteClock()
  const checked = lastChecked(lastCheckedAt, now)

  return (
    <time dateTime={lastCheckedAt} className="min-w-0 truncate">
      {checked
        ? t('channels.lastChecked.ago', { value: -checked.count, range: checked.unit })
        : t('channels.lastChecked.justNow')}
    </time>
  )
}

type LiveStatusBadgeProps = {
  liveStatus: LiveStatus
}

function LiveStatusBadge({ liveStatus }: LiveStatusBadgeProps) {
  const { t } = useTranslation()
  const text = t(`channels.liveStatus.${liveStatus}`)

  switch (liveStatus) {
    case 'live':
      return <Badge>{text}</Badge>
    case 'notLive':
      return <Badge variant="outline">{text}</Badge>
    case 'unknown':
      return (
        <Badge variant="outline" className="border-dashed border-muted-foreground/50">
          {text}
        </Badge>
      )
  }
}
