import { debounce } from 'es-toolkit'
import { SearchIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Input } from '@/components/ui/input.tsx'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select.tsx'
import { useChannelListParams } from '@/features/channels/hooks/use-channel-list-params.ts'
import { useIsMobile } from '@/hooks/use-mobile.ts'
import type { ChannelStatus } from '@/types/api.ts'

export function ChannelFilters() {
  const { q, status, setSearch, setStatus } = useChannelListParams()

  return (
    <div className="flex items-center gap-2 md:gap-3">
      <ChannelSearch q={q} onSearch={setSearch} />
      <StatusSelect status={status} onStatusChange={setStatus} />
    </div>
  )
}

const typingPauseMs = 300

type ChannelSearchProps = {
  q: string
  /** Must keep its identity between renders, or each render restarts the typing pause. */
  onSearch: (q: string) => void
}

function ChannelSearch({ q, onSearch }: ChannelSearchProps) {
  const { t } = useTranslation()
  const isMobile = useIsMobile()
  const [text, setText] = useState(q)
  const [lastQ, setLastQ] = useState(q)
  // The search this box sent last, to tell its own change of the URL from a link, Back or "Clear filters".
  const [sentQ, setSentQ] = useState(q)

  if (q !== lastQ) {
    setLastQ(q)
    if (q !== sentQ) {
      setSentQ(q)
      setText(q)
    }
  }

  useEffect(() => {
    const nextQ = text.trim()
    if (nextQ === q) return
    const searchAfterPause = debounce(() => {
      setSentQ(nextQ)
      onSearch(nextQ)
    }, typingPauseMs)
    searchAfterPause()
    return () => searchAfterPause.cancel()
  }, [text, q, onSearch])

  return (
    <div className="relative min-w-0 flex-1 md:max-w-90">
      <SearchIcon className="pointer-events-none absolute top-3 left-3 size-4 text-muted-foreground" />
      <Input
        type="search"
        aria-label="Search channels"
        placeholder={
          isMobile
            ? t('channels.list.searchPlaceholderShort')
            : t('channels.list.searchPlaceholder')
        }
        className="h-10 pl-9"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
    </div>
  )
}

type StatusSelectProps = {
  status: ChannelStatus | null
  onStatusChange: (status: ChannelStatus | null) => void
}

function StatusSelect({ status, onStatusChange }: StatusSelectProps) {
  const { t } = useTranslation()
  const statusNames: Record<ChannelStatus | 'all', string> = {
    all: t('channels.list.allStatuses'),
    stopped: t('channels.status.stopped'),
    listening: t('channels.status.listening'),
    recording: t('channels.status.recording'),
  }

  return (
    <Select<ChannelStatus | 'all'>
      items={statusNames}
      value={status ?? 'all'}
      onValueChange={(value) => onStatusChange(value === 'all' ? null : value)}
    >
      <SelectTrigger className="w-37 shrink-0 gap-1 data-[size=default]:h-10">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {(['all', 'stopped', 'listening', 'recording'] as const).map((value) => (
          <SelectItem key={value} value={value}>
            {statusNames[value]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
