import { capitalize } from 'es-toolkit'
import type { LucideIcon } from 'lucide-react'
import {
  BellIcon,
  ChevronDownIcon,
  CreditCardIcon,
  DownloadIcon,
  LanguagesIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MenuIcon,
  MonitorIcon,
  MoonIcon,
  PanelLeftIcon,
  RadioIcon,
  SunIcon,
  SunMoonIcon,
  UserIcon,
  VideoIcon,
  XIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useState } from 'react'
import { Link, useMatch } from 'react-router'

import { Badge } from '@/components/ui/badge.tsx'
import { Button, buttonVariants } from '@/components/ui/button.tsx'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog.tsx'
import { Meter } from '@/components/ui/meter.tsx'
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from '@/components/ui/popover.tsx'
import { Separator } from '@/components/ui/separator.tsx'
import { SheetClose } from '@/components/ui/sheet.tsx'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  useSidebar,
} from '@/components/ui/sidebar.tsx'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group.tsx'
import { paths } from '@/config/paths.ts'
import { usePlanUsage } from '@/lib/plan-usage.ts'
import {
  closeUpgradeDialog,
  useUpgradeDialog,
  type UpgradeReason,
} from '@/stores/upgrade-dialog.ts'

// Picking a link in the phone drawer closes it; shadcn leaves it open.
function useCloseDrawerOnPick() {
  const { isMobile, setOpenMobile } = useSidebar()
  return isMobile ? () => setOpenMobile(false) : undefined
}

type UsageMeterProps = {
  label: string
  used: number
  total: number
}

function UsageMeter({ label, used, total }: UsageMeterProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">
          {used} <span className="font-normal text-muted-foreground">/ {total}</span>
        </span>
      </div>
      <Meter aria-label={label} value={used} max={total} />
    </div>
  )
}

function PlanUsageCard() {
  const closeDrawer = useCloseDrawerOnPick()
  const { data: usage } = usePlanUsage()
  const planName = usage && capitalize(usage.plan)
  const planText = usage?.isEnded ? `${planName} ended` : planName

  return (
    <section className="flex flex-col gap-3 rounded-lg border bg-background p-3 text-sm group-data-[collapsible=icon]:hidden">
      {/* h-5 is the badge's height, so the row doesn't grow when the plan loads. */}
      <div className="flex h-5 items-center justify-between gap-2">
        <span className="text-muted-foreground">Current plan</span>
        {planText && <Badge variant="outline">{planText}</Badge>}
      </div>
      <UsageMeter label="Hours used" used={usage?.hoursUsed ?? 0} total={usage?.hoursTotal ?? 0} />
      <UsageMeter
        label="Listeners used"
        used={usage?.listenersUsed ?? 0}
        total={usage?.listenerLimit ?? 0}
      />
      <Link
        to={paths.billing.getHref()}
        onClick={closeDrawer}
        className={buttonVariants({ className: 'h-10 w-full' })}
      >
        Upgrade plan
      </Link>
    </section>
  )
}

function upgradeText(reason: UpgradeReason) {
  switch (reason) {
    case 'listenerLimit':
      return {
        title: 'All your listeners are in use',
        body: 'Stop listening on another channel, or upgrade your plan to listen to more at once.',
      }
    case 'noHoursLeft':
      return {
        title: 'No recording hours left',
        body: "You've used all your recording hours for this month. Upgrade your plan to keep recording.",
      }
    case 'trialEnded':
      return { title: 'Your trial has ended', body: 'Choose a plan to start listening again.' }
    case 'planEnded':
      return { title: 'Your plan has ended', body: 'Choose a plan to start listening again.' }
  }
}

/** openUpgradeDialog(reason) shows it, with "Maybe later" and "Upgrade plan". */
// Phone below md, the app's breakpoint: shadcn's 16px from each side, with "Upgrade plan" above "Maybe later".
function UpgradeDialog() {
  const { reason, open } = useUpgradeDialog()
  const text = reason && upgradeText(reason)

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => nextOpen || closeUpgradeDialog()}>
      <DialogContent showCloseButton={false} className="sm:max-w-[calc(100%-2rem)] md:max-w-lg">
        <DialogHeader>
          <DialogTitle>{text?.title}</DialogTitle>
          <DialogDescription>{text?.body}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="sm:flex-col-reverse md:flex-row">
          <DialogClose render={<Button variant="outline" className="h-10" />}>
            Maybe later
          </DialogClose>
          <DialogClose
            nativeButton={false}
            render={
              <Link
                to={paths.billing.getHref()}
                className={buttonVariants({ className: 'h-10' })}
              />
            }
          >
            Upgrade plan
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

type Notification = {
  id: number
  title: string
  detail: string
  time: string
  unread: boolean
}

// Placeholders until the app has notification data.
const notifications: Notification[] = [
  {
    id: 1,
    title: 'A channel you follow went live and its recording has started automatically',
    detail: 'Recording started automatically',
    time: '2m ago',
    unread: true,
  },
  {
    id: 2,
    title: 'Recording ready',
    detail: 'Your recording is ready to watch and download',
    time: '1h ago',
    unread: true,
  },
  {
    id: 3,
    title: 'Recording failed',
    detail: 'The stream ended before the recording could start',
    time: '3h ago',
    unread: true,
  },
  {
    id: 4,
    title: 'Channel went live',
    detail: 'Recording started automatically',
    time: '5h ago',
    unread: false,
  },
  {
    id: 5,
    title: 'Recording ready',
    detail: 'Your recording is ready to watch and download',
    time: '8h ago',
    unread: false,
  },
  {
    id: 6,
    title: 'Channel went live',
    detail: 'Recording started automatically',
    time: 'Yesterday',
    unread: false,
  },
  {
    id: 7,
    title: 'Recording ready',
    detail: 'Your recording is ready to watch and download',
    time: 'Yesterday',
    unread: false,
  },
  {
    id: 8,
    title: 'Export finished',
    detail: 'Your export is ready to download',
    time: '2 days ago',
    unread: false,
  },
  {
    id: 9,
    title: 'Channel went live',
    detail: 'Recording started automatically',
    time: '2 days ago',
    unread: false,
  },
  {
    id: 10,
    title: 'Recording ready',
    detail: 'Your recording is ready to watch and download',
    time: '3 days ago',
    unread: false,
  },
  {
    id: 11,
    title: 'Channel went live',
    detail: 'Recording started automatically',
    time: '4 days ago',
    unread: false,
  },
  {
    id: 12,
    title: 'Recording ready',
    detail: 'Your recording is ready to watch and download',
    time: '5 days ago',
    unread: false,
  },
]

const unreadCount = notifications.filter((notification) => notification.unread).length

// Rows do nothing yet, so they are buttons rather than links.
function NotificationRow({ title, detail, time, unread }: Notification) {
  return (
    <button
      type="button"
      className="flex w-full items-start gap-3 rounded-lg border p-3 text-left outline-none hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:hover:bg-muted/50"
    >
      {/* Read rows keep an empty slot so their text lines up with the unread rows. */}
      <span
        className={unread ? 'mt-1.5 size-2 shrink-0 rounded-full bg-foreground' : 'size-2 shrink-0'}
      />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-baseline justify-between gap-3">
          <span className={unread ? 'min-w-0 truncate font-semibold' : 'min-w-0 truncate'}>
            {title}
          </span>
          <span className="shrink-0 text-xs text-muted-foreground">{time}</span>
        </span>
        <span className="truncate text-xs text-muted-foreground">{detail}</span>
      </span>
    </button>
  )
}

// A Popover at every width.
function NotificationsMenu() {
  // Controlled, so the link can close the panel.
  const [open, setOpen] = useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="relative size-10 rounded-full md:border-border md:aria-expanded:border-foreground"
          />
        }
      >
        <BellIcon className="size-5" />
        <span className="absolute top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-0.5 text-[10px] leading-none font-semibold text-primary-foreground md:-top-1 md:-right-1 md:h-4.5 md:min-w-4.5 md:px-1 md:text-[11px]">
          {unreadCount}
        </span>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="max-h-[min(720px,var(--available-height))] w-90 max-w-(--available-width) gap-0 overflow-hidden p-0"
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b p-4">
          <div className="flex flex-col">
            <PopoverTitle className="text-base font-semibold">Notifications</PopoverTitle>
            <span className="text-xs text-muted-foreground">{unreadCount} unread</span>
          </div>
          {/* Does nothing until the app has notification data. */}
          <Button variant="ghost" className="h-10 px-3 text-xs font-normal">
            Mark all read
          </Button>
        </div>
        <ul className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto p-2">
          {notifications.map((notification) => (
            <li key={notification.id}>
              <NotificationRow {...notification} />
            </li>
          ))}
        </ul>
        {/* A plain link, closed through state: Base UI's Close would give it a button role. */}
        <Link
          to={paths.notifications.getHref()}
          onClick={() => setOpen(false)}
          className="flex h-12 shrink-0 items-center justify-center border-t font-semibold outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset dark:hover:bg-muted/50"
        >
          View all notifications
        </Link>
      </PopoverContent>
    </Popover>
  )
}

// Placeholders until the app has user data.
const userName = 'User'
const userEmail = 'user@example.com'

const menuLinks: { label: string; to: string; icon: LucideIcon }[] = [
  { label: 'Account', to: paths.account.getHref(), icon: UserIcon },
  { label: 'Billing', to: paths.billing.getHref(), icon: CreditCardIcon },
]

type ToggleOption = {
  value: string
  content: ReactNode
}

const themeOptions: ToggleOption[] = [
  { value: 'light', content: <SunIcon className="size-4" /> },
  { value: 'dark', content: <MoonIcon className="size-4" /> },
  { value: 'system', content: <MonitorIcon className="size-4" /> },
]

const languageOptions: ToggleOption[] = [
  { value: 'vi', content: 'VN' },
  { value: 'en', content: 'EN' },
  { value: 'zh', content: 'CN' },
]

type ToggleRowProps = {
  label: string
  icon: LucideIcon
  value: string
  onValueChange: (value: string) => void
  options: ToggleOption[]
}

function ToggleRow({ label, icon: Icon, value, onValueChange, options }: ToggleRowProps) {
  return (
    <div className="flex h-10 items-center justify-between gap-2 px-2">
      <span className="flex items-center gap-2">
        <Icon className="size-4" />
        {label}
      </span>
      {/* Base UI lets a click unpress the pressed button, which would leave none, so that change is ignored. */}
      <ToggleGroup
        value={[value]}
        onValueChange={(next) => next.length > 0 && onValueChange(next[0])}
        spacing={0.5}
        className="h-full rounded-lg border p-0.5"
      >
        {options.map((option) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            className="h-full w-11 rounded-md px-0 text-xs font-semibold text-muted-foreground aria-pressed:text-foreground"
          >
            {option.content}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}

const rowClassName = 'h-10 justify-start gap-2 px-2 text-sm font-normal'

// A Popover, not a Menu: the Theme and Language button groups don't fit a Menu's arrow-key rows.
function UserMenu() {
  // Placeholders: theming and translation are out of scope. Kept here so a choice survives closing the panel.
  const [theme, setTheme] = useState('system')
  const [language, setLanguage] = useState('en')
  // Controlled, since Base UI's Close would give the links a button role.
  const [open, setOpen] = useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            className="h-10 min-w-10 rounded-full p-0 md:gap-2 md:border-border md:pr-2 md:pl-1 md:aria-expanded:border-foreground"
          />
        }
      >
        <span className="flex size-8 items-center justify-center rounded-full bg-muted font-semibold max-md:group-aria-expanded/button:ring-2 max-md:group-aria-expanded/button:ring-foreground">
          {userName.charAt(0)}
        </span>
        <span className="hidden md:inline">{userName}</span>
        <ChevronDownIcon className="hidden transition-transform group-aria-expanded/button:rotate-180 md:block" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-70 max-w-(--available-width) gap-2 p-2">
        <div className="flex flex-col p-2">
          <PopoverTitle className="text-base font-semibold">{userName}</PopoverTitle>
          <span className="text-xs text-muted-foreground">{userEmail}</span>
        </div>
        <Separator />
        {/* Picking a link closes the panel, even on its own page. */}
        {menuLinks.map(({ label, to, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            onClick={() => setOpen(false)}
            className={buttonVariants({ variant: 'ghost', className: rowClassName })}
          >
            <Icon />
            {label}
          </Link>
        ))}
        <Separator />
        <ToggleRow
          label="Theme"
          icon={SunMoonIcon}
          value={theme}
          onValueChange={setTheme}
          options={themeOptions}
        />
        <ToggleRow
          label="Language"
          icon={LanguagesIcon}
          value={language}
          onValueChange={setLanguage}
          options={languageOptions}
        />
        <Separator />
        {/* Auth is out of scope, so Log out only closes the panel for now. */}
        <Button variant="ghost" className={rowClassName} onClick={() => setOpen(false)}>
          <LogOutIcon />
          Log out
        </Button>
      </PopoverContent>
    </Popover>
  )
}

// Our own trigger, since shadcn's SidebarTrigger always draws the panel icon.
// Ctrl/Cmd+B does the same, through shadcn's SidebarProvider.
function AppSidebarTrigger() {
  const { isMobile, toggleSidebar } = useSidebar()

  return (
    <Button variant="ghost" size="icon" className="size-10" onClick={toggleSidebar}>
      {isMobile ? <MenuIcon className="size-5" /> : <PanelLeftIcon className="size-5" />}
    </Button>
  )
}

type NavItem = {
  label: string
  to: string
  icon: LucideIcon
  end?: boolean
}

// Overview matches only `/`. The rest also match their child URLs, once areas have them.
// Account and Billing live in the user menu, so no link here is active on their pages.
const navItems: NavItem[] = [
  { label: 'Overview', to: paths.overview.getHref(), icon: LayoutDashboardIcon, end: true },
  { label: 'Channels', to: paths.channels.getHref(), icon: RadioIcon },
  { label: 'Recordings', to: paths.recordings.getHref(), icon: VideoIcon },
  { label: 'Exports', to: paths.exports.getHref(), icon: DownloadIcon },
  { label: 'Notifications', to: paths.notifications.getHref(), icon: BellIcon },
]

function NavMenuItem({ label, to, icon: Icon, end = false }: NavItem) {
  const { isMobile } = useSidebar()
  const isActive = useMatch({ path: to, end }) !== null
  const closeDrawer = useCloseDrawerOnPick()

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={isActive}
        className="h-10 p-1.5 text-base group-data-[collapsible=icon]:h-10! group-data-[collapsible=icon]:p-1.5! data-active:font-semibold [&_svg]:size-5"
        tooltip={isMobile ? undefined : { children: label }}
        render={<Link to={to} />}
        onClick={closeDrawer}
      >
        <Icon />
        <span>{label}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

// Links keep 40px height and 6px padding everywhere, so icons don't move when the sidebar collapses.
// No tooltip in the drawer: a focused link's hidden tooltip would still swallow the Esc that closes it.
function AppSidebar() {
  const { isMobile } = useSidebar()
  const closeDrawer = useCloseDrawerOnPick()

  return (
    // From 768px up it collapses to a 48px icon rail.
    <Sidebar collapsible="icon">
      {/* Same 56px height as the top bar, so the two line up. */}
      <SidebarHeader className="h-14 flex-row items-center py-0">
        <SidebarMenu className="min-w-0 flex-1">
          <SidebarMenuItem>
            {/* No left padding, so the LC circle sits 8px from the edge both expanded and in the rail. */}
            <SidebarMenuButton
              size="lg"
              className="pl-0"
              tooltip={isMobile ? undefined : 'LiveCatch'}
              render={<Link to={paths.overview.getHref()} />}
              onClick={closeDrawer}
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                LC
              </span>
              <span className="text-lg font-bold">LiveCatch</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        {/* SheetClose needs a Sheet, and only the phone drawer is one. */}
        {isMobile && (
          <SheetClose render={<Button variant="ghost" size="icon" className="size-10 shrink-0" />}>
            <XIcon className="size-5" />
          </SheetClose>
        )}
      </SidebarHeader>
      <SidebarContent>
        <nav>
          <SidebarGroup>
            <SidebarMenu className="gap-2">
              {navItems.map((item) => (
                <NavMenuItem key={item.to} {...item} />
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </nav>
      </SidebarContent>
      {/* Outside the scrolling content, so the usage card stays pinned to the bottom. */}
      <SidebarFooter>
        <PlanUsageCard />
      </SidebarFooter>
    </Sidebar>
  )
}

type AppLayoutProps = {
  children: ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    // shadcn writes the desktop sidebar's state to this cookie but never reads it back, so a reload would expand it.
    // The phone drawer isn't stored, so it always starts closed.
    <SidebarProvider defaultOpen={!document.cookie.includes('sidebar_state=false')}>
      <AppSidebar />
      {/* Not SidebarInset: it renders a <main> of its own, and the page's <main> lives in here. */}
      <div className="flex min-w-0 flex-1 flex-col bg-background">
        <header className="flex h-14 shrink-0 items-center gap-1 border-b px-2 md:gap-2">
          <AppSidebarTrigger />
          <div className="ml-auto flex items-center gap-1 md:gap-2">
            <NotificationsMenu />
            <UserMenu />
          </div>
        </header>
        <main id="content" className="mx-auto flex w-full max-w-[1872px] flex-1 flex-col p-4">
          {children}
        </main>
      </div>
      {/* On every page, since a refusal can arrive after the user has left the page that asked. */}
      <UpgradeDialog />
    </SidebarProvider>
  )
}
