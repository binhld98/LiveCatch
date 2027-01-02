import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button.tsx'

type ChannelPaginationProps = {
  page: number
  pageCount: number
  onPageChange: (page: number) => void
}

export function ChannelPagination({ page, pageCount, onPageChange }: ChannelPaginationProps) {
  const { t } = useTranslation()

  function goTo(nextPage: number) {
    onPageChange(nextPage)
    window.scrollTo(0, 0)
  }

  return (
    <div className="flex items-center justify-between gap-4 pt-1 md:justify-center">
      <Button
        variant="outline"
        className="h-10 px-3.5"
        disabled={page <= 1}
        onClick={() => goTo(page - 1)}
      >
        {t('channels.list.previous')}
      </Button>
      <span className="text-sm text-muted-foreground">
        {t('channels.list.pageOf', { page, total: pageCount })}
      </span>
      <Button
        variant="outline"
        className="h-10 px-3.5"
        disabled={page >= pageCount}
        onClick={() => goTo(page + 1)}
      >
        {t('channels.list.next')}
      </Button>
    </div>
  )
}
