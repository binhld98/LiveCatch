import type { ListeningRefusalCode, PlanUsage } from '@/types/api.ts'

// Order matters: must match the server's refusal precedence.
export function getListeningRefusal(usage: PlanUsage): ListeningRefusalCode | null {
  if (usage.isEnded) return usage.plan === 'trial' ? 'trialEnded' : 'planEnded'
  if (usage.hoursUsed >= usage.hoursTotal) return 'noHoursLeft'
  if (usage.listenersUsed >= usage.listenerLimit) return 'listenerLimit'
  return null
}
