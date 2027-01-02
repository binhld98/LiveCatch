import { cn } from 'cn'
import { ExternalLinkIcon, TrashIcon, VideoIcon } from 'lucide-react'
import type { ReactElement, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'

import { Button, buttonVariants } from '@/components/ui/button.tsx'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip.tsx'
import { platformNames } from '@/features/channels/utils/channel-identity.ts'
import type { Channel } from '@/types/api.ts'

import { ListeningButton } from './listening-button.tsx'

const iconButtonClassName = 'h-10 w-full'

type IconActionProps = {
  label: string
  render: ReactElement
  children: ReactNode
}

function IconAction({ label, render, children }: IconActionProps) {
  return (
    <Tooltip>
      <TooltipTrigger aria-label={label} render={render}>
        {children}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  )
}

type ChannelCardFooterProps = {
  channel: Channel
  onStopRecording: () => void
  onRemove: () => void
}

export function ChannelCardFooter({ channel, onStopRecording, onRemove }: ChannelCardFooterProps) {
  const { t } = useTranslation()
  // cn, as in Button: buttonVariants alone keeps the base's transparent border and 32px size.
  const linkClassName = cn(
    buttonVariants({ variant: 'outline', size: 'icon' }),
    iconButtonClassName,
  )

  return (
    <div className="grid grid-cols-2 gap-2">
      <ListeningButton channel={channel} onStopRecording={onStopRecording} />
      <div className="grid grid-cols-3 gap-1">
        <IconAction
          label={t('channels.card.openOn', { platform: platformNames[channel.platform] })}
          render={
            <a
              href={channel.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClassName}
            />
          }
        >
          <ExternalLinkIcon />
        </IconAction>
        <IconAction
          label={t('channels.card.viewRecordings')}
          render={
            <Link
              to={`/recordings?channel=${encodeURIComponent(channel.id)}`}
              className={linkClassName}
            />
          }
        >
          <VideoIcon />
        </IconAction>
        <IconAction
          label={t('channels.card.remove')}
          render={
            <Button
              variant="outline"
              size="icon"
              className={cn(iconButtonClassName, 'text-destructive hover:text-destructive')}
              onClick={onRemove}
            />
          }
        >
          <TrashIcon />
        </IconAction>
      </div>
    </div>
  )
}
