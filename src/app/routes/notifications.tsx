import { useTranslation } from 'react-i18next'

import { ContentLayout } from '@/components/layouts/content-layout.tsx'

export function NotificationsRoute() {
  const { t } = useTranslation()

  return <ContentLayout title={t('shared.nav.notifications')} />
}
