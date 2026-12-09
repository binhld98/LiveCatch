import { useChannels } from '../api/use-channels.ts'
import { ChannelGridPlaceholder } from './channel-grid-placeholder.tsx'
import { ChannelGrid } from './channel-grid.tsx'
import { LoadFailed } from './load-failed.tsx'
import { NoChannels } from './no-channels.tsx'

// Picks the state from whether there's data, not from the query's status, so a refetch, failed or not,
// leaves the grid as it was.
export function Channels() {
  const { data, isError, isFetching, refetch } = useChannels()

  if (data) {
    return data.items.length === 0 ? <NoChannels /> : <ChannelGrid channels={data.items} />
  }
  // isError stays true while "Try again" refetches, and the placeholders should show meanwhile.
  if (isError && !isFetching) {
    return <LoadFailed onRetry={() => void refetch()} />
  }
  return <ChannelGridPlaceholder />
}
