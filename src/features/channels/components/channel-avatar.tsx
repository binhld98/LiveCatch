import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar.tsx'
import { channelInitials } from '@/features/channels/utils/channel-identity.ts'

type ChannelAvatarProps = {
  name: string
  avatarUrl: string | null
}

export function ChannelAvatar({ name, avatarUrl }: ChannelAvatarProps) {
  return (
    <Avatar className="size-12">
      <AvatarImage src={avatarUrl ?? undefined} />
      <AvatarFallback className="text-base font-semibold">{channelInitials(name)}</AvatarFallback>
    </Avatar>
  )
}
