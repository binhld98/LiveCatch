import type { ReactNode } from 'react'

import { Head } from '@/components/seo/head.tsx'
import { useIsMobile } from '@/hooks/use-mobile.ts'

type ContentLayoutProps = {
  /** The tab title and the page's <h1>. */
  title: string
  description?: string
  /** Page buttons: beside the title on desktop, at the bottom on phones. */
  actions?: ReactNode
  children?: ReactNode
}

export function ContentLayout({ title, description, actions, children }: ContentLayoutProps) {
  const isMobile = useIsMobile()

  return (
    <div className="flex flex-col gap-6">
      <Head title={title} description={description} />
      <header className="flex items-center justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">{title}</h1>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
        {!isMobile && actions}
      </header>
      {children}
      {isMobile && actions && (
        <div className="sticky bottom-3 z-10 mt-1 mb-1 flex flex-col *:shadow-lg">{actions}</div>
      )}
    </div>
  )
}
