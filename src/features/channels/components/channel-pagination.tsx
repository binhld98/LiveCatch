import { Button } from '@/components/ui/button.tsx'

type ChannelPaginationProps = {
  page: number
  pageCount: number
  onPageChange: (page: number) => void
}

export function ChannelPagination({ page, pageCount, onPageChange }: ChannelPaginationProps) {
  function goTo(nextPage: number) {
    onPageChange(nextPage)
    // The buttons sit below the cards, so the new page would open at its end.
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
        Previous
      </Button>
      <span className="text-sm text-muted-foreground">
        Page {page} of {pageCount}
      </span>
      <Button
        variant="outline"
        className="h-10 px-3.5"
        disabled={page >= pageCount}
        onClick={() => goTo(page + 1)}
      >
        Next
      </Button>
    </div>
  )
}
