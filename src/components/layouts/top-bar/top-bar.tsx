import type { ReactNode } from 'react'

import { AppSidebarTrigger } from '@/components/layouts/sidebar/app-sidebar-trigger.tsx'

type TopBarProps = {
  notifications: ReactNode
  userMenu: ReactNode
}

// Controls are 40px tall, on phones and from 768px up.
export function TopBar({ notifications, userMenu }: TopBarProps) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-1 border-b px-2 md:gap-2">
      <AppSidebarTrigger className="size-10" />
      <div className="ml-auto flex items-center gap-1 md:gap-2">
        {notifications}
        {userMenu}
      </div>
    </header>
  )
}
