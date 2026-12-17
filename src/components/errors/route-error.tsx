import { Head } from '@/components/seo/head.tsx'

// Shown centered in the content area when a page throws, so the sidebar and top bar keep working.
export function RouteError() {
  return (
    <div className="flex flex-1 items-center justify-center text-center">
      <Head />
      <div className="flex max-w-md flex-col gap-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Something went wrong 😟
        </h1>
        <p className="text-sm text-muted-foreground">This page hit an error.</p>
      </div>
    </div>
  )
}
