import { accountName, platformNames } from '@/features/channels/utils/channel-identity.ts'
import type { Platform } from '@/types/api.ts'

type ChannelIdentityLineProps = {
  platform: Platform
  username: string | null
}

export function ChannelIdentityLine({ platform, username }: ChannelIdentityLineProps) {
  const account = accountName({ platform, username })

  return (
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
