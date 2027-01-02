import { useTranslation } from 'react-i18next'

import { Badge } from '@/components/ui/badge.tsx'
import { Skeleton } from '@/components/ui/skeleton.tsx'
import { paths } from '@/config/paths.ts'
import { ChannelAvatar } from '@/features/channels/components/channel-avatar.tsx'
import { ChannelIdentityLine } from '@/features/channels/components/channel-identity-line.tsx'
import { accountName } from '@/features/channels/utils/channel-identity.ts'
import type { ChannelPreview } from '@/types/api.ts'

import { NewTabLink } from './new-tab-link.tsx'

type ChannelLookupProps = {
  preview: ChannelPreview | undefined
  failed: boolean
}

export function ChannelLookup({ preview, failed }: ChannelLookupProps) {
  const { t } = useTranslation()

  if (preview) {
    return (
      <>
        <ChannelPreviewCard preview={preview} />
        {preview.isInList && <AlreadyInList preview={preview} />}
      </>
    )
  }
  if (failed) {
    return <p className="text-sm text-destructive">{t('channels.addForm.lookupFailed')}</p>
  }
  return <ChannelPreviewPlaceholder />
}

type ChannelPreviewProps = {
  preview: ChannelPreview
}

function AlreadyInList({ preview }: ChannelPreviewProps) {
  const { t } = useTranslation()
  const search = encodeURIComponent(accountName(preview) ?? preview.name)

  return (
    <p className="text-sm text-destructive">
      {t('channels.addForm.alreadyInList')}{' '}
      <NewTabLink to={`${paths.channels.getHref()}?q=${search}`}>
        {t('channels.addForm.showInList')}
      </NewTabLink>
    </p>
  )
}

function ChannelPreviewCard({ preview }: ChannelPreviewProps) {
  const { t } = useTranslation()

  return (
    <div className="flex items-center gap-3 rounded-xl border p-3">
      <ChannelAvatar name={preview.name} avatarUrl={preview.avatarUrl} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate font-semibold">{preview.name}</p>
        <ChannelIdentityLine platform={preview.platform} username={preview.username} />
      </div>
      {preview.isLive && <Badge>{t('channels.liveStatus.live')}</Badge>}
    </div>
  )
}

function ChannelPreviewPlaceholder() {
  return (
    <div className="flex items-center gap-3 rounded-xl border p-3">
      <Skeleton className="size-12 rounded-full" />
      <div className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-3.5 w-[55%]" />
        <Skeleton className="h-3 w-[40%]" />
      </div>
    </div>
  )
}
