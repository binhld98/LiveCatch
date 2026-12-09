import { http, HttpResponse } from 'msw'

import { env } from '@/config/env.ts'
import type { PlanUsage } from '@/types/api.ts'

import { countListeners, db } from '../db.ts'
import { networkDelay } from '../utils.ts'

export const planUsageHandlers = [
  http.get(`${env.API_URL}/plan-usage`, async () => {
    await networkDelay()
    return HttpResponse.json<PlanUsage>({ ...db.plan, listenersUsed: countListeners() })
  }),
]
