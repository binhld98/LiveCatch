import { Head } from '@/components/seo/head.tsx'

// The last resort, when the shell itself throws, shown as a full page.
export function AppError() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-background p-4 text-center">
      <Head />
      <div className="flex max-w-md flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Something went wrong 😟
        </h1>
        <p className="text-sm text-muted-foreground">The app hit an error.</p>
      </div>
    </main>
  )
}
