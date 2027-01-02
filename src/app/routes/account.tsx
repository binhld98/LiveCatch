import { useTranslation } from 'react-i18next'

import { ContentLayout } from '@/components/layouts/content-layout.tsx'

export function AccountRoute() {
  const { t } = useTranslation()

  return <ContentLayout title={t('shared.nav.account')} />
}
