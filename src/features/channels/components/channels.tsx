import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Navigate } from 'react-router'

import { Button } from '@/components/ui/button.tsx'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from '@/components/ui/empty.tsx'
import { useChannelList } from '@/features/channels/api/get-channel-list.ts'
import { useChannelListParams } from '@/features/channels/hooks/use-channel-list-params.ts'
import type { Channel } from '@/types/api.ts'

import { ChannelCardPlaceholder } from './channel-card/channel-card-placeholder.tsx'
import { ChannelCard, type CardOverlayKind } from './channel-card/channel-card.tsx'
import { ChannelFilters } from './channel-filters.tsx'
import { ChannelPagination } from './channel-pagination.tsx'

export function Channels() {
  return (
    <div className="flex flex-col gap-4">
      <ChannelFilters />
      <ChannelResults />
    </div>
  )
}

const channelsPerPage = 12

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
          <ChannelGrid channels={data.items} />
          {pageCount > 1 && (
            <ChannelPagination page={page} pageCount={pageCount} onPageChange={setPage} />
          )}
        </>
      )
    }
    if (data.total > 0) {
      return (
        <>
          <Navigate replace to={{ search: getPageSearch(pageCount) }} />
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

const gridClassName =
  'grid auto-rows-fr grid-cols-[repeat(auto-fill,minmax(max(min(290px,100%),calc((100%-3rem)/4)),1fr))] gap-4'

type ChannelGridProps = {
  channels: Channel[]
}

function ChannelGrid({ channels }: ChannelGridProps) {
  const [openOverlay, setOpenOverlay] = useState<{
    channelId: string
    kind: CardOverlayKind
  } | null>(null)

  const overlayChannel = openOverlay && channels.find(({ id }) => id === openOverlay.channelId)
  if (
    openOverlay &&
    (!overlayChannel ||
      (openOverlay.kind === 'stopRecording' && overlayChannel.status !== 'recording'))
  ) {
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
  const { t } = useTranslation()

  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyTitle>{t('channels.list.emptyTitle')}</EmptyTitle>
        <EmptyDescription>{t('channels.list.emptyBody')}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  )
}

type NoMatchProps = {
  onClear: () => void
}

function NoMatch({ onClear }: NoMatchProps) {
  const { t } = useTranslation()

  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyTitle>{t('channels.list.noMatchTitle')}</EmptyTitle>
        <EmptyDescription>{t('channels.list.noMatchBody')}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" className="h-10" onClick={onClear}>
          {t('channels.list.clearFilters')}
        </Button>
      </EmptyContent>
    </Empty>
  )
}

type LoadFailedProps = {
  onRetry: () => void
}

function LoadFailed({ onRetry }: LoadFailedProps) {
  const { t } = useTranslation()

  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyTitle>{t('channels.list.loadFailedTitle')}</EmptyTitle>
        <EmptyDescription>{t('channels.list.loadFailedBody')}</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button variant="outline" className="h-10" onClick={onRetry}>
          {t('shared.actions.tryAgain')}
        </Button>
      </EmptyContent>
    </Empty>
  )
}
