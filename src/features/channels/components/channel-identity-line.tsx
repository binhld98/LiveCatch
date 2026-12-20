import { accountName, platformNames } from '@/features/channels/utils/channel-identity.ts'
import type { Platform } from '@/types/api.ts'

type ChannelIdentityLineProps = {
  platform: Platform
  username: string | null
}

/** "@name · TikTok", or the platform alone when there's no account name. */
export function ChannelIdentityLine({ platform, username }: ChannelIdentityLineProps) {
  const account = accountName({ platform, username })

  return (
    // Only the account name is cut off, so the platform always shows.
    <p className="flex text-sm text-muted-foreground">
      {account !== null && (
        <>
          <span className="truncate">{account}</span>
          <span className="shrink-0 whitespace-pre"> · </span>
        </>
      )}
      <span className="shrink-0">{platformNames[platform]}</span>
    </p>
  )
}
