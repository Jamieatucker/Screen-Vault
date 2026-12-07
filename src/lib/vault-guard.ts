import type { ScreenVaultState } from "@/types/media";

export function canOverwriteVault(
  existing: ScreenVaultState,
  next: ScreenVaultState,
  allowEmpty: boolean,
): boolean {
  if (next.entries.length > 0) {
    return true;
  }
  if (existing.entries.length === 0) {
    return true;
  }
  return allowEmpty;
}
