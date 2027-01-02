export const en = {
  shared: {
    nav: {
      overview: 'Overview',
      channels: 'Channels',
      recordings: 'Recordings',
      exports: 'Exports',
      notifications: 'Notifications',
      account: 'Account',
      billing: 'Billing',
    },
    errors: {
      title: 'Something went wrong',
      appBody: 'LiveCatch hit an error. Reload the page to try again.',
      pageBody: 'This page hit an error. Reload it, or pick another page from the menu.',
      reloadPage: 'Reload page',
      notFoundTitle: 'Page not found',
      notFoundBody: "That page doesn't exist or has moved.",
    },
    plan: {
      current: 'Current plan',
      ended: '{{plan}} ended',
      hoursUsed: 'Hours used',
      listenersUsed: 'Listeners used',
    },
    planName: {
      trial: 'Trial',
      plus: 'Plus',
      pro: 'Pro',
      max: 'Max',
    },
    notifications: {
      unread: '{{count}} unread',
      markAllRead: 'Mark all read',
      viewAll: 'View all notifications',
    },
    userMenu: {
      theme: 'Theme',
      language: 'Language',
      logOut: 'Log out',
    },
    theme: {
      light: 'Light',
      dark: 'Dark',
      system: 'System',
    },
    upgradeTitle: {
      listenerLimit: 'All your listeners are in use',
      noHoursLeft: 'No recording hours left',
      trialEnded: 'Your trial has ended',
      planEnded: 'Your plan has ended',
    },
    upgradeBody: {
      listenerLimit:
        'Stop listening on another channel, or upgrade your plan to listen to more at once.',
      noHoursLeft:
        "You've used all your recording hours for this month. Upgrade your plan to keep recording.",
      trialEnded: 'Choose a plan to start listening again.',
      planEnded: 'Choose a plan to start listening again.',
    },
    actions: {
      upgradePlan: 'Upgrade plan',
      maybeLater: 'Maybe later',
    },
  },
  channels: {
    page: {
      description: 'Add channels and choose which ones to listen to.',
    },
  },
} as const

type SameKeys<Node> = {
  [Key in keyof Node]: Node[Key] extends string ? string : SameKeys<Node[Key]>
}

export type Translation = SameKeys<typeof en>
