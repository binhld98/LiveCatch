import { create } from 'zustand'

/** Why the plan stops the user. The dialog turns it into its title and body. */
export type UpgradeReason = 'listenerLimit' | 'noHoursLeft' | 'trialEnded' | 'planEnded'

type UpgradeDialogState = {
  // Kept after closing, so the text stays while the dialog animates out.
  reason: UpgradeReason | null
  open: boolean
}

export const useUpgradeDialog = create<UpgradeDialogState>(() => ({ reason: null, open: false }))

/** Opens the upgrade dialog from anywhere, like sonner's toast(). AppLayout mounts it. */
export function openUpgradeDialog(reason: UpgradeReason) {
  useUpgradeDialog.setState({ reason, open: true })
}

export function closeUpgradeDialog() {
  useUpgradeDialog.setState({ open: false })
}
