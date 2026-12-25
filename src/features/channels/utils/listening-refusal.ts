import type { ListeningRefusalCode, PlanUsage } from '@/types/api.ts'

/** Why the plan stops the user from listening to another channel, checked in the server's order, or null. */
export function getListeningRefusal(usage: PlanUsage): ListeningRefusalCode | null {
  if (usage.isEnded) return usage.plan === 'trial' ? 'trialEnded' : 'planEnded'
  if (usage.hoursUsed >= usage.hoursTotal) return 'noHoursLeft'
  if (usage.listenersUsed >= usage.listenerLimit) return 'listenerLimit'
  return null
}
