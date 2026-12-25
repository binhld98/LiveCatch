import { useCallback } from 'react'
import { useSearchParams } from 'react-router'

import type { ChannelStatus } from '@/types/api.ts'

const statuses: readonly string[] = ['stopped', 'listening', 'recording'] satisfies ChannelStatus[]

function isChannelStatus(value: string | null): value is ChannelStatus {
  return value !== null && statuses.includes(value)
}

/** The grid's search, channel status and page, kept in the URL. An unknown status counts as none, and an invalid page as 1. */
export function useChannelListParams() {
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q')?.trim() ?? ''
  const statusParam = searchParams.get('status')
  const status = isChannelStatus(statusParam) ? statusParam : null

  const pageParam = Number(searchParams.get('page'))
  const page = Number.isInteger(pageParam) && pageParam >= 1 ? pageParam : 1

  const setSearch = useCallback(
    (nextQ: string) => {
      setSearchParams(
        (params) => {
          if (nextQ) params.set('q', nextQ)
          else params.delete('q')
          params.delete('page')
          return params
        },
        // Refining a search replaces it, so Back doesn't step through the typing.
        { replace: q !== '' && nextQ !== '' },
      )
    },
    [q, setSearchParams],
  )

  function setStatus(nextStatus: ChannelStatus | null) {
    // The dropdown also reports a pick of the current status, which should keep the page.
    if (nextStatus === status) return
    setSearchParams((params) => {
      if (nextStatus) params.set('status', nextStatus)
      else params.delete('status')
      params.delete('page')
      return params
    })
  }

  /** The query string of another page of the same list. */
  function getPageSearch(nextPage: number) {
    const params = new URLSearchParams(searchParams)
    if (nextPage > 1) params.set('page', String(nextPage))
    else params.delete('page')
    return `?${params}`
  }

  function setPage(nextPage: number) {
    setSearchParams(getPageSearch(nextPage))
  }

  /** Back to the first page of every channel. */
  function reset() {
    // Already there, so no extra step for Back.
    if (!q && !status && page === 1) return
    setSearchParams((params) => {
      params.delete('q')
      params.delete('status')
      params.delete('page')
      return params
    })
  }

  return { q, status, page, setSearch, setStatus, setPage, getPageSearch, reset }
}
