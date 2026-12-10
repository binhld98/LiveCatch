import { http, HttpResponse } from 'msw'

import { env } from '@/config/env.ts'
import { countListeners, db } from '@/testing/mocks/db.ts'
import { networkDelay } from '@/testing/mocks/utils.ts'
import type { PlanUsage } from '@/types/api.ts'

export const planUsageHandlers = [
  http.get(`${env.API_URL}/plan-usage`, async () => {
    await networkDelay()
    return HttpResponse.json<PlanUsage>({ ...db.plan, listenersUsed: countListeners() })
  }),
]
