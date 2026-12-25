import { useCallback } from 'react'
import { useSearchParams } from 'react-router'

import type { ChannelStatus } from '@/types/api.ts'

const statuses: readonly string[] = ['stopped', 'listening', 'recording'] satisfies ChannelStatus[]

function isChannelStatus(value: string | null): value is ChannelStatus {
  return value !== null && statuses.includes(value)
}

/** The grid's search and channel status, kept in the URL. An unknown status counts as none. */
export function useChannelFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const q = searchParams.get('q')?.trim() ?? ''
  const statusParam = searchParams.get('status')
  const status = isChannelStatus(statusParam) ? statusParam : null

  const setSearch = useCallback(
    (nextQ: string) => {
      setSearchParams(
        (params) => {
          if (nextQ) params.set('q', nextQ)
          else params.delete('q')
          return params
        },
        // Refining a search replaces it, so Back doesn't step through the typing.
        { replace: q !== '' && nextQ !== '' },
      )
    },
    [q, setSearchParams],
  )

  function setStatus(nextStatus: ChannelStatus | null) {
    setSearchParams((params) => {
      if (nextStatus) params.set('status', nextStatus)
      else params.delete('status')
      return params
    })
  }

  function clearFilters() {
    // Nothing to clear, so no extra step for Back.
    if (!q && !status) return
    setSearchParams((params) => {
      params.delete('q')
      params.delete('status')
      return params
    })
  }

  return { q, status, setSearch, setStatus, clearFilters }
}
