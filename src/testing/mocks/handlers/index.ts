import { channelsHandlers } from './channels.ts'
import { eventsHandlers } from './events.ts'
import { planUsageHandlers } from './plan-usage.ts'

export const handlers = [...channelsHandlers, ...eventsHandlers, ...planUsageHandlers]
