import { useTranslation } from 'react-i18next'

import { Head } from '@/components/seo/head.tsx'

export function PageError() {
  const { t } = useTranslation()

  return (
    <div className="flex flex-1 items-center justify-center text-center">
      <Head title={t('shared.errors.title')} />
      <div className="max-w-md space-y-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          {t('shared.errors.title')} 😟
        </h1>
        <p className="text-sm text-muted-foreground">{t('shared.errors.pageBody')}</p>
      </div>
    </div>
  )
}
