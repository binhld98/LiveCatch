import { Head } from '@/components/seo/head.tsx'

// Shown centered in the content area when a page throws.
export function PageError() {
  return (
    <div className="flex flex-1 items-center justify-center text-center">
      <Head title="Something went wrong" />
      <div className="max-w-md space-y-1">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          Something went wrong 😟
        </h1>
        <p className="text-sm text-muted-foreground">
          This page hit an error. Reload it, or pick another page from the menu.
        </p>
      </div>
    </div>
  )
}
