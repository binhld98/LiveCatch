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
      cancel: 'Cancel',
      tryAgain: 'Try again',
    },
  },
  channels: {
    page: {
      description: 'Add channels and choose which ones to listen to.',
    },
    status: {
      stopped: 'Stopped',
      listening: 'Listening',
      recording: 'Recording',
    },
    liveStatus: {
      live: 'Live',
      notLive: 'Not live',
      unknown: 'Unknown',
    },
    stopReason: {
      hoursRanOut: 'Recording hours ran out',
      trialEnded: 'Your trial ended',
      planEnded: 'Your plan ended',
      planChanged: 'Your plan changed',
    },
    lastChecked: {
      justNow: 'Checked just now',
      ago: 'Checked {{value, relativetime}}',
    },
    actions: {
      addChannel: 'Add channel',
      startListening: 'Start listening',
      stopListening: 'Stop listening',
      stopRecording: 'Stop recording',
    },
    card: {
      openOn: 'Open on {{platform}}',
      viewRecordings: 'View recordings',
      remove: 'Remove',
      removeTitle: 'Remove this channel?',
      removeBody: 'Its recordings stay until they expire.',
      removeRecordingBody:
        'Its recordings stay until they expire. The recording in progress stops now and keeps what was captured.',
      removeConfirm: 'Remove channel',
      stopRecordingTitle: 'Stop recording?',
      stopRecordingBody:
        "The recording stops now and keeps what was captured. Listening stops too, so later broadcasts aren't recorded until you start listening again.",
    },
    addForm: {
      link: 'Channel link',
      linkPlaceholder: 'Paste a TikTok or Douyin link',
      linkInvalid: 'Paste a TikTok or Douyin link.',
      lookupFailed: "We couldn't recognize this channel. Check the link.",
      alreadyInList: 'This channel is already in your list.',
      showInList: 'Show in list',
      listeningHint: 'LiveCatch records every broadcast while listening is on.',
      addFailed: "The channel couldn't be added. Try again.",
    },
    list: {
      searchPlaceholder: 'Search by name or username',
      searchPlaceholderShort: 'Name or username',
      allStatuses: 'All statuses',
      previous: 'Previous',
      next: 'Next',
      pageOf: 'Page {{page}} of {{total}}',
      emptyTitle: 'No channels yet',
      emptyBody: 'Add a channel and LiveCatch records its broadcasts when listening is on.',
      noMatchTitle: 'No channels match',
      noMatchBody: 'Try another search or status.',
      clearFilters: 'Clear filters',
      loadFailedTitle: "Channels couldn't be loaded",
      loadFailedBody: 'Check your connection and try again.',
    },
    toast: {
      added: 'Channel added',
      addedNotListening: "Channel added. Listening couldn't start.",
      removed: 'Channel removed',
      removeFailed: "Couldn't remove the channel. Try again.",
      startListeningFailed: "Couldn't start listening. Try again.",
      stopListeningFailed: "Couldn't stop listening. Try again.",
      stopRecordingFailed: "Couldn't stop recording. Try again.",
    },
  },
} as const

type SameKeys<Node> = {
  [Key in keyof Node]: Node[Key] extends string ? string : SameKeys<Node[Key]>
}

export type Translation = SameKeys<typeof en>
