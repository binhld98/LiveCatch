import { useTranslation } from 'react-i18next'

import { Head } from '@/components/seo/head.tsx'

export function NotFoundRoute() {
  const { t } = useTranslation()

  return (
    <main className="flex min-h-svh items-center justify-center bg-background p-4 text-center">
      <Head title={t('shared.errors.notFoundTitle')} />
      <div className="max-w-md space-y-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          {t('shared.errors.notFoundTitle')}
        </h1>
        <p className="text-sm text-muted-foreground">{t('shared.errors.notFoundBody')}</p>
      </div>
    </main>
  )
}
