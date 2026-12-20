import { findChannelLink } from '@/features/channels/utils/find-channel-link.ts'

describe('findChannelLink', () => {
  it.each([
    'https://www.tiktok.com/@mikacooks',
    'https://www.tiktok.com/@mika.cooks_88/live',
    'https://www.tiktok.com/@mikacooks/video/7156012345678901234',
    'https://m.tiktok.com/@mikacooks',
    'https://vm.tiktok.com/ZMabc123/',
    'https://vt.tiktok.com/ZSabc123/',
    'https://www.tiktok.com/t/ZTRC5xgJp',
    'https://live.douyin.com/745964462470',
    'https://live.douyin.com/yall1102',
    'https://www.douyin.com/user/MS4wLjABAAAAv7iSuuXDJGDvJkmH_vz1qkDZYo1apxgzaxdBSeIuPiM',
    'https://v.douyin.com/iQFeBnt/',
  ])('accepts %s', (link) => {
    expect(findChannelLink(link)).toBe(link)
  })

  it('adds https:// to a link typed without it', () => {
    expect(findChannelLink('tiktok.com/@mikacooks')).toBe('https://tiktok.com/@mikacooks')
  })

  it('finds the link in TikTok share text', () => {
    expect(
      findChannelLink(
        "Check out Mika Cooks Live's LIVE on TikTok! https://vm.tiktok.com/ZMabc123/",
      ),
    ).toBe('https://vm.tiktok.com/ZMabc123/')
  })

  it('finds the link in Douyin share text, where Chinese runs straight after it', () => {
    expect(
      findChannelLink(
        '2.84 nqe:/ 小鹿直播间正在直播 https://v.douyin.com/L4FJNR3/复制此链接，打开Dou音搜索',
      ),
    ).toBe('https://v.douyin.com/L4FJNR3/')
  })

  it('leaves out punctuation that ends a sentence', () => {
    expect(findChannelLink('Watch (https://www.tiktok.com/@mikacooks).')).toBe(
      'https://www.tiktok.com/@mikacooks',
    )
  })

  it('returns the first channel link when there are several', () => {
    expect(
      findChannelLink('https://live.douyin.com/745964462470 https://www.tiktok.com/@mikacooks'),
    ).toBe('https://live.douyin.com/745964462470')
  })

  it.each([
    ['plain text', 'mika cooks live'],
    ['a bare username', '@mikacooks'],
    ['another site', 'https://www.youtube.com/@mikacooks'],
    ['a look-alike domain', 'https://notiktok.com/@mikacooks'],
    ['a TikTok page that names no channel', 'https://www.tiktok.com/explore'],
    ['a Douyin video link', 'https://www.douyin.com/video/7156012345678901234'],
    ['an empty box', ''],
  ])('returns null for %s', (_, text) => {
    expect(findChannelLink(text)).toBeNull()
  })

  it('skips other links and finds the channel link after them', () => {
    expect(
      findChannelLink('https://www.youtube.com/@mikacooks and https://www.tiktok.com/@mikacooks'),
    ).toBe('https://www.tiktok.com/@mikacooks')
  })
})
