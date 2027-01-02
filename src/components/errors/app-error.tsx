import { useTranslation } from 'react-i18next'

import { Head } from '@/components/seo/head.tsx'
import { Button } from '@/components/ui/button.tsx'

export function AppError() {
  const { t } = useTranslation()

  return (
    <main className="flex min-h-svh items-center justify-center bg-background p-4 text-center">
      <Head title={t('shared.errors.title')} />
      <div className="flex max-w-md flex-col items-center gap-6">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            {t('shared.errors.title')} 😟
          </h1>
          <p className="text-sm text-muted-foreground">{t('shared.errors.appBody')}</p>
        </div>
        <Button className="h-10 px-4" onClick={() => window.location.reload()}>
          {t('shared.errors.reloadPage')}
        </Button>
      </div>
    </main>
  )
}
