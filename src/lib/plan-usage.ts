import { queryOptions, useQuery } from '@tanstack/react-query'

import type { PlanUsage } from '@/types/api.ts'

import { api } from './api-client.ts'
import type { QueryConfig } from './react-query.ts'

// Shared, not in a feature: the plan card shows it on every screen, and channels' changes refresh it.

export function getPlanUsage(): Promise<PlanUsage> {
  return api.get<PlanUsage, PlanUsage>('/plan-usage')
}

export function getPlanUsageQueryOptions() {
  return queryOptions({
    queryKey: ['plan-usage'],
    queryFn: getPlanUsage,
  })
}

type UsePlanUsageOptions = {
  queryConfig?: QueryConfig<typeof getPlanUsageQueryOptions>
}

export function usePlanUsage({ queryConfig }: UsePlanUsageOptions = {}) {
  return useQuery({ ...getPlanUsageQueryOptions(), ...queryConfig })
}
