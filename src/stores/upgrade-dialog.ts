import { create } from 'zustand'

export type UpgradeReason = 'listenerLimit' | 'noHoursLeft' | 'trialEnded' | 'planEnded'

type UpgradeDialogState = {
  // Kept after closing, so the text stays while the dialog animates out.
  reason: UpgradeReason | null
  open: boolean
}

export const useUpgradeDialog = create<UpgradeDialogState>(() => ({ reason: null, open: false }))

export function openUpgradeDialog(reason: UpgradeReason) {
  useUpgradeDialog.setState({ reason, open: true })
}

export function closeUpgradeDialog() {
  useUpgradeDialog.setState({ open: false })
}
