import { Head } from '@/components/seo/head.tsx'
import { Button } from '@/components/ui/button.tsx'

// The last resort, when the layout itself throws, shown as a full page.
export function AppError() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-background p-4 text-center">
      <Head title="Something went wrong" />
      <div className="flex max-w-md flex-col items-center gap-6">
        <div className="space-y-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            Something went wrong 😟
          </h1>
          <p className="text-sm text-muted-foreground">
            LiveCatch hit an error. Reload the page to try again.
          </p>
        </div>
        <Button className="h-10 px-4" onClick={() => window.location.reload()}>
          Reload page
        </Button>
      </div>
    </main>
  )
}
