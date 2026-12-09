import { Link } from 'react-router'

import { Head } from '@/components/seo/head.tsx'
import { buttonVariants } from '@/components/ui/button.tsx'
import { paths } from '@/config/paths.ts'

// Rendered by the `*` route, a full page outside the app layout.
export function NotFoundPage() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-background p-4 text-center">
      <Head title="404 not found" />
      <div className="flex max-w-md flex-col items-center gap-6">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">404 not found</h1>
          <p className="text-sm text-muted-foreground">That page doesn't exist or has moved.</p>
        </div>
        <Link to={paths.overview.getHref()} className={buttonVariants({ className: 'h-10 px-4' })}>
          Go to Overview
        </Link>
      </div>
    </main>
  )
}
