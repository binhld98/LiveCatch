import { queryOptions, useQuery } from '@tanstack/react-query'

import type { PlanUsage } from '@/types/api.ts'

import { api } from './api-client.ts'
import type { QueryConfig } from './react-query.ts'

export function getPlanUsage(): Promise<PlanUsage> {
  return api.get<PlanUsage, PlanUsage>('/plan-usage')
}

const pollInterval = 60_000

export function getPlanUsageQueryOptions() {
  return queryOptions({
    queryKey: ['plan-usage'],
    queryFn: getPlanUsage,
    refetchInterval: pollInterval,
  })
}

type UsePlanUsageOptions = {
  queryConfig?: QueryConfig<typeof getPlanUsageQueryOptions>
}

export function usePlanUsage({ queryConfig }: UsePlanUsageOptions = {}) {
  return useQuery({ ...getPlanUsageQueryOptions(), ...queryConfig })
}
