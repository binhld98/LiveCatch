import type { UpgradeReason } from '@/stores/upgrade-dialog.ts'

export function upgradeText(reason: UpgradeReason) {
  switch (reason) {
    case 'listenerLimit':
      return {
        title: 'All your listeners are in use',
        body: 'Stop listening on another channel, or upgrade your plan to listen to more at once.',
      }
    case 'noHoursLeft':
      return {
        title: 'No recording hours left',
        body: "You've used all your recording hours for this month. Upgrade your plan to keep recording.",
      }
    case 'trialEnded':
      return { title: 'Your trial has ended', body: 'Choose a plan to start listening again.' }
    case 'planEnded':
      return { title: 'Your plan has ended', body: 'Choose a plan to start listening again.' }
  }
}
