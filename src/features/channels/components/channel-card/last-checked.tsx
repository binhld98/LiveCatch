import { useMinuteClock } from '@/features/channels/hooks/use-minute-clock.ts'
import { checkedAgo } from '@/features/channels/lib/last-checked.ts'

type LastCheckedProps = {
  lastCheckedAt: string
}

// Its own component, so the minute clock re-renders only this text, not the card.
export function LastChecked({ lastCheckedAt }: LastCheckedProps) {
  const now = useMinuteClock()

  return (
    <time dateTime={lastCheckedAt} className="min-w-0 truncate">
      {checkedAgo(lastCheckedAt, now)}
    </time>
  )
}
