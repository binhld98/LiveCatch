import { channelsHandlers } from './channels.ts'
import { planUsageHandlers } from './plan-usage.ts'

export const handlers = [...channelsHandlers, ...planUsageHandlers]
