import { Badge } from '@/components/ui/badge.tsx'
import { ChannelAvatar } from '@/features/channels/components/channel-avatar.tsx'
import { ChannelIdentityLine } from '@/features/channels/components/channel-identity-line.tsx'
import type { Channel, ChannelStatus } from '@/types/api.ts'

type ChannelCardHeaderProps = {
  channel: Channel
}

export function ChannelCardHeader({ channel }: ChannelCardHeaderProps) {
  return (
    <div className="flex items-center gap-3">
      <ChannelAvatar name={channel.name} avatarUrl={channel.avatarUrl} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h2 className="truncate font-semibold">{channel.name}</h2>
        <ChannelIdentityLine platform={channel.platform} username={channel.username} />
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
          <span className="size-1.5 rounded-full bg-destructive" />
          Recording
        </Badge>
      )
  }
}
