import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'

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
  const titleId = useId()
  const descriptionId = useId()
  const cancelRef = useRef<HTMLButtonElement>(null)
  // Read on the first render: StrictMode reruns effects, and by then Cancel already has focus.
  const [opener] = useState(() => document.activeElement)

  useEffect(() => {
    cancelRef.current?.focus()
    return () => {
      // Focus inside the removed overlay falls to body. A passive cleanup runs after the card drops inert, so
      // the opener can take it back. Focus already elsewhere, such as on another card's button, stays there.
      if (document.activeElement === document.body && opener instanceof HTMLElement) {
        opener.focus()
      }
    }
  }, [opener])

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && !busy) {
      onCancel()
    }
  }

  return (
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- a dialog handles Escape on its container
    <div
      role="alertdialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      className="absolute inset-0 flex flex-col justify-center gap-2 bg-card/80 p-4"
      onKeyDown={handleKeyDown}
    >
      <p id={titleId} className="text-[15px] font-semibold">
        {title}
      </p>
      <p id={descriptionId} className="text-[13px]">
        {description}
      </p>
      <div className="flex gap-2 pt-1">
        {/* Focusable while busy, as in ListeningButton. */}
        <Button
          variant="destructive"
          className="h-10 flex-1 bg-destructive text-white hover:bg-destructive/90 dark:bg-destructive dark:hover:bg-destructive/90 data-disabled:opacity-50"
          disabled={busy}
          focusableWhenDisabled
          onClick={onConfirm}
        >
          {busy && <Spinner aria-hidden="true" />}
          {confirmLabel}
        </Button>
        <Button
          ref={cancelRef}
          variant="outline"
          className="h-10 flex-1"
          disabled={busy}
          onClick={onCancel}
        >
          Cancel
        </Button>
      </div>
    </div>
  )
}
