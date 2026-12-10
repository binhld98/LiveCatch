import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar.tsx'
import { Badge } from '@/components/ui/badge.tsx'
import {
  accountName,
  channelInitials,
  platformNames,
} from '@/features/channels/utils/channel-identity.ts'
import type { Channel, ChannelStatus } from '@/types/api.ts'

type ChannelCardHeaderProps = {
  channel: Channel
}

export function ChannelCardHeader({ channel }: ChannelCardHeaderProps) {
  const account = accountName(channel)

  return (
    <div className="flex items-center gap-3">
      {/* Decorative: the name is right beside it. */}
      <Avatar aria-hidden="true" className="size-12">
        <AvatarImage src={channel.avatarUrl ?? undefined} alt="" />
        <AvatarFallback className="text-base font-semibold">
          {channelInitials(channel.name)}
        </AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h2 className="truncate font-semibold">{channel.name}</h2>
        {/* Only the account name is cut off, so the platform always shows. */}
        <p className="flex text-sm text-muted-foreground">
          {account !== null && (
            <>
              <span className="truncate">{account}</span>
              <span className="shrink-0 whitespace-pre"> · </span>
            </>
          )}
          <span className="shrink-0">{platformNames[channel.platform]}</span>
        </p>
      </div>
      <ChannelStatusBadge status={channel.status} />
    </div>
  )
}

type ChannelStatusBadgeProps = {
  status: ChannelStatus
}

function ChannelStatusBadge({ status }: ChannelStatusBadgeProps) {
  switch (status) {
    case 'stopped':
      return <Badge variant="outline">Stopped</Badge>
    case 'listening':
      return <Badge variant="secondary">Listening</Badge>
    case 'recording':
      return (
        <Badge variant="destructive">
          <span aria-hidden="true" className="size-1.5 rounded-full bg-destructive" />
          Recording
        </Badge>
      )
  }
}
