// The accepted forms in the design's Input table, by host. Short links are opaque: the server follows them.
const channelPaths: Record<string, RegExp> = {
  'tiktok.com': /^\/(?:@[^/]+(?:\/live|\/video\/\d+)?|t\/[^/]+)\/?$/,
  'www.tiktok.com': /^\/(?:@[^/]+(?:\/live|\/video\/\d+)?|t\/[^/]+)\/?$/,
  'm.tiktok.com': /^\/@[^/]+(?:\/live|\/video\/\d+)?\/?$/,
  'vm.tiktok.com': /^\/[^/]+\/?$/,
  'vt.tiktok.com': /^\/[^/]+\/?$/,
  'live.douyin.com': /^\/[^/]+\/?$/,
  'douyin.com': /^\/user\/[^/]+\/?$/,
  'www.douyin.com': /^\/user\/[^/]+\/?$/,
  'v.douyin.com': /^\/[^/]+\/?$/,
}

/**
 * The first TikTok or Douyin channel link in any text, such as share text from the apps, or null.
 * A link without a scheme gets https://.
 */
export function findChannelLink(text: string): string | null {
  // Share text runs Chinese straight into the link, so a link is a run of printable ASCII.
  for (const word of text.match(/[\x21-\x7e]+/g) ?? []) {
    const candidate = word.replace(/^[^a-z]+/i, '').replace(/[.,;:!?'")\]}>]+$/, '')
    const link = /^https?:\/\//i.test(candidate) ? candidate : `https://${candidate}`
    if (isChannelLink(link)) return link
  }
  return null
}

function isChannelLink(link: string) {
  if (!URL.canParse(link)) return false
  const { hostname, pathname } = new URL(link)
  return channelPaths[hostname]?.test(pathname) ?? false
}
