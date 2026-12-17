import type { KeyboardEvent } from 'react'

import { Button } from '@/components/ui/button.tsx'
import { Spinner } from '@/components/ui/spinner.tsx'

type CardOverlayProps = {
  title: string
  description: string
  confirmLabel: string
  /** Shows the confirm button busy and holds the overlay open until the change is saved. */
  busy: boolean
  onConfirm: () => void
  onCancel: () => void
}

/**
 * A confirmation that covers its card, which ChannelCard blurs beneath it. Not modal: the rest of the grid
 * stays usable, so Escape works only while focus is inside.
 */
export function CardOverlay({
  title,
  description,
  confirmLabel,
  busy,
  onConfirm,
  onCancel,
}: CardOverlayProps) {
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && !busy) {
      onCancel()
    }
  }

  return (
    <div
      className="absolute inset-0 flex flex-col justify-center gap-2 bg-card/80 p-4"
      onKeyDown={handleKeyDown}
    >
      <p className="text-[15px] font-semibold">{title}</p>
      <p className="text-[13px]">{description}</p>
      <div className="flex gap-2 pt-1">
        <Button
          variant="destructive"
          className="h-10 flex-1 bg-destructive text-white hover:bg-destructive/90 dark:bg-destructive dark:hover:bg-destructive/90"
          disabled={busy}
          onClick={onConfirm}
        >
          {busy && <Spinner />}
          {confirmLabel}
        </Button>
        <Button variant="outline" className="h-10 flex-1" disabled={busy} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  )
}
