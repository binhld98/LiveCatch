import type { ReactNode } from 'react'

import { AppSidebarProvider } from './sidebar/app-sidebar-provider.tsx'
import { AppSidebar } from './sidebar/app-sidebar.tsx'
import { TopBar } from './top-bar/top-bar.tsx'

/** `notifications` and `userMenu` are slots, so the shared layout imports no feature. */
type AppLayoutProps = {
  notifications: ReactNode
  userMenu: ReactNode
  children: ReactNode
}

export function AppLayout({ notifications, userMenu, children }: AppLayoutProps) {
  return (
    <AppSidebarProvider>
      <AppSidebar />
      {/* Not SidebarInset: it renders a <main> of its own, and the page's <main> lives in here. */}
      <div className="flex min-w-0 flex-1 flex-col bg-background">
        <TopBar notifications={notifications} userMenu={userMenu} />
        {/* Content stops growing at 1872px and centers. */}
        <main id="content" className="mx-auto flex w-full max-w-[1872px] flex-1 flex-col p-4">
          {children}
        </main>
      </div>
    </AppSidebarProvider>
  )
}
