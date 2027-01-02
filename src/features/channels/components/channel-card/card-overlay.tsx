import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button.tsx'
import { Spinner } from '@/components/ui/spinner.tsx'

type CardOverlayProps = {
  title: string
  description: string
  confirmLabel: string
  busy: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function CardOverlay({
  title,
  description,
  confirmLabel,
  busy,
  onConfirm,
  onCancel,
}: CardOverlayProps) {
  const { t } = useTranslation()

  return (
    <div className="absolute inset-0 flex flex-col justify-center gap-2 bg-card/80 p-4">
      <p className="text-[15px] font-semibold">{title}</p>
      <p className="text-[13px]">{description}</p>
      <div className="flex gap-2 pt-1">
        <Button
          variant="destructive"
          className="h-10 flex-1 bg-destructive text-white hover:bg-destructive/90 dark:bg-destructive/60 dark:hover:bg-destructive/50"
          disabled={busy}
          onClick={onConfirm}
        >
          {busy && <Spinner />}
          {confirmLabel}
        </Button>
        <Button variant="outline" className="h-10 flex-1" disabled={busy} onClick={onCancel}>
          {t('shared.actions.cancel')}
        </Button>
      </div>
    </div>
  )
}
