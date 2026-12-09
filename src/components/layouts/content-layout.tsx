import type { ReactNode } from 'react'

import { Head } from '@/components/seo/head.tsx'

type ContentLayoutProps = {
  /** The tab title and the page's <h1>. */
  title: string
  description?: string
  children?: ReactNode
}

export function ContentLayout({ title, description, children }: ContentLayoutProps) {
  return (
    <div className="flex flex-col gap-6">
      <Head title={title} description={description} />
      <header className="space-y-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </header>
      {children}
    </div>
  )
}
