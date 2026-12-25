import { Badge } from '@/components/ui/badge.tsx'
import { Skeleton } from '@/components/ui/skeleton.tsx'
import { paths } from '@/config/paths.ts'
import { useChannelPreview } from '@/features/channels/api/get-channel-preview.ts'
import { ChannelAvatar } from '@/features/channels/components/channel-avatar.tsx'
import { ChannelIdentityLine } from '@/features/channels/components/channel-identity-line.tsx'
import { accountName } from '@/features/channels/utils/channel-identity.ts'
import type { ChannelPreview } from '@/types/api.ts'

import { NewTabLink } from './new-tab-link.tsx'

type ChannelLookupProps = {
  link: string
}

/** What shows below the box while a link is looked up: a placeholder, then the preview or the failure. */
export function ChannelLookup({ link }: ChannelLookupProps) {
  const { data, isError } = useChannelPreview({ link })

  if (data) {
    return (
      <>
        <ChannelPreviewCard preview={data} />
        {data.isInList && <AlreadyInList preview={data} />}
      </>
    )
  }
  if (isError) {
    return (
      <p className="text-sm text-destructive">
        We couldn&apos;t recognize this channel. Check the link.
      </p>
    )
  }
  return <ChannelPreviewPlaceholder />
}

type ChannelPreviewProps = {
  preview: ChannelPreview
}

function AlreadyInList({ preview }: ChannelPreviewProps) {
  const search = encodeURIComponent(accountName(preview) ?? preview.name)

  return (
    <p className="text-sm text-destructive">
      This channel is already in your list.{' '}
      {/* The page ignores the search for now: S2-10 reads it. */}
      <NewTabLink to={`${paths.channels.getHref()}?q=${search}`}>Show in list</NewTabLink>
    </p>
  )
}

function ChannelPreviewCard({ preview }: ChannelPreviewProps) {
  return (
    <div className="flex items-center gap-3 rounded-xl border p-3">
      <ChannelAvatar name={preview.name} avatarUrl={preview.avatarUrl} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate font-semibold">{preview.name}</p>
        <ChannelIdentityLine platform={preview.platform} username={preview.username} />
      </div>
      {preview.isLive && <Badge>Live</Badge>}
    </div>
  )
}

function ChannelPreviewPlaceholder() {
  return (
    <div
      aria-label="Looking up the channel"
      className="flex items-center gap-3 rounded-xl border p-3"
    >
      <Skeleton className="size-12 rounded-full" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-3.5 w-[55%]" />
        <Skeleton className="h-3 w-[40%]" />
      </div>
    </div>
  )
}
