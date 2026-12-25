import { ExternalLinkIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

type NewTabLinkProps = {
  to: string
  children: ReactNode
}

/** A link inside one of the dialog's messages. It opens a new tab, so the dialog keeps its input. */
export function NewTabLink({ to, children }: NewTabLinkProps) {
  return (
    <Link
      to={to}
      target="_blank"
      className="inline-flex items-center gap-1 font-medium text-foreground underline underline-offset-4"
    >
      {children}
      <ExternalLinkIcon className="size-3.5" />
    </Link>
  )
}
