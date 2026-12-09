/** Every page's route path, for the router, and its href, for links. Hrefs leave out the Pages base path. */
export const paths = {
  overview: { path: '/', getHref: () => '/' },
  channels: { path: '/channels', getHref: () => '/channels' },
  recordings: { path: '/recordings', getHref: () => '/recordings' },
  exports: { path: '/exports', getHref: () => '/exports' },
  notifications: { path: '/notifications', getHref: () => '/notifications' },
  account: { path: '/account', getHref: () => '/account' },
  billing: { path: '/billing', getHref: () => '/billing' },
} as const
