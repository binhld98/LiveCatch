import { Head } from '@/components/seo/head.tsx'

export function NotFoundRoute() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-background p-4 text-center">
      <Head title="Page not found" />
      <div className="max-w-md space-y-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">Page not found</h1>
        <p className="text-sm text-muted-foreground">That page doesn't exist or has moved.</p>
      </div>
    </main>
  )
}
