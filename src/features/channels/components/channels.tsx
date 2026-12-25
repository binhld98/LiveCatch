import { useState } from 'react'
import { Navigate } from 'react-router'

import { Button } from '@/components/ui/button.tsx'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty.tsx'
import { useChannelEvents } from '@/features/channels/api/channel-events.ts'
import { useChannelList } from '@/features/channels/api/get-channel-list.ts'
import { useChannelListParams } from '@/features/channels/hooks/use-channel-list-params.ts'
import type { Channel } from '@/types/api.ts'

import { ChannelCardPlaceholder } from './channel-card/channel-card-placeholder.tsx'
import { ChannelCard, type CardOverlayKind } from './channel-card/channel-card.tsx'
import { ChannelFilters } from './channel-filters.tsx'
import { ChannelPagination } from './channel-pagination.tsx'

export function Channels() {
  useChannelEvents()

  return (
    <div className="flex flex-col gap-4">
      <ChannelFilters />
      <ChannelResults />
    </div>
  )
}

// The server's page size, which its answers don't carry.
const channelsPerPage = 12

// Picks the state from whether there's data, not from the query's status, so a refetch, failed or not,
// leaves the grid as it was.
function ChannelResults() {
  const { q, status, page, setPage, getPageSearch, reset } = useChannelListParams()
  const { data, isError, isFetching, refetch } = useChannelList({
    request: { q: q || undefined, status: status ?? undefined, page: page > 1 ? page : undefined },
  })

  if (data) {
    const pageCount = Math.ceil(data.total / channelsPerPage)
    if (data.items.length > 0) {
      return (
        <>
          {/* A new grid per list: a card can leave one with its overlay open, and it must not come back with it. */}
          <ChannelGrid key={`${status}:${page}:${q}`} channels={data.items} />
          {pageCount > 1 && (
            <ChannelPagination page={page} pageCount={pageCount} onPageChange={setPage} />
          )}
        </>
      )
    }
    // Beyond the last page, as when its last card left. A copy can be older than an add that brought the page
    // back, so only a fresh answer moves the user.
    if (data.total > 0) {
      return (
        <>
          {!isFetching && <Navigate replace to={{ search: getPageSearch(pageCount) }} />}
          <ChannelGridPlaceholder />
        </>
      )
    }
    return q || status ? <NoMatch onClear={reset} /> : <NoChannels />
  }
  // isError stays true while "Try again" refetches, and the placeholders should show meanwhile.
  if (isError && !isFetching) {
    return <LoadFailed onRetry={() => void refetch()} />
  }
  return <ChannelGridPlaceholder />
}

// Columns at least 290px wide, up to 4, with equal row heights. Shared by the grid and its placeholders.
const gridClassName =
  'grid auto-rows-fr grid-cols-[repeat(auto-fill,minmax(max(min(290px,100%),calc((100%-3rem)/4)),1fr))] gap-4'

type ChannelGridProps = {
  channels: Channel[]
}

function ChannelGrid({ channels }: ChannelGridProps) {
  // One overlay at a time across the grid: opening another closes the first.
  const [openOverlay, setOpenOverlay] = useState<{
    channelId: string
    kind: CardOverlayKind
  } | null>(null)

  // The recording can end by itself while its overlay asks, and confirming would then turn listening off.
  const overlayChannel = channels.find(({ id }) => id === openOverlay?.channelId)
  if (openOverlay?.kind === 'stopRecording' && overlayChannel?.status !== 'recording') {
    setOpenOverlay(null)
  }

  return (
    <div className={gridClassName}>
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

function ChannelGridPlaceholder() {
  return (
    <div className={gridClassName}>
      {Array.from({ length: channelsPerPage }, (_, index) => (
        <ChannelCardPlaceholder key={index} />
      ))}
    </div>
  )
}

function NoChannels() {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyTitle>No channels yet</EmptyTitle>
        <EmptyDescription>
          Add a channel and LiveCatch records its broadcasts when listening is on.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

type NoMatchProps = {
  onClear: () => void
}

function NoMatch({ onClear }: NoMatchProps) {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyTitle>No channels match</EmptyTitle>
        <EmptyDescription>Try another search or status.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" className="h-10" onClick={onClear}>
          Clear filters
        </Button>
      </EmptyContent>
    </Empty>
  )
}

type LoadFailedProps = {
  onRetry: () => void
}

function LoadFailed({ onRetry }: LoadFailedProps) {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyTitle>Channels couldn't be loaded</EmptyTitle>
        <EmptyDescription>Check your connection and try again.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" className="h-10" onClick={onRetry}>
          Try again
        </Button>
      </EmptyContent>
    </Empty>
  )
}
