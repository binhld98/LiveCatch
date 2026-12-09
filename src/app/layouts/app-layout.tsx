import type { ReactNode } from 'react'

import { AppSidebarProvider } from './sidebar/app-sidebar-provider.tsx'
import { AppSidebar } from './sidebar/app-sidebar.tsx'
import { TopBar } from './top-bar/top-bar.tsx'

type AppLayoutProps = {
  children: ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <AppSidebarProvider>
      <AppSidebar />
      {/* Not SidebarInset: it renders a <main> of its own, and the page's <main> lives in here. */}
      <div className="flex min-w-0 flex-1 flex-col bg-background">
        <TopBar />
        {/* Content stops growing at 1872px and centers. */}
        <main id="content" className="mx-auto flex w-full max-w-[1872px] flex-1 flex-col p-4">
          {children}
        </main>
      </div>
    </AppSidebarProvider>
  )
}
