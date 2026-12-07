import { parseScreenVaultState } from "@/lib/schema";
import type { ScreenVaultState } from "@/types/media";

export const VAULT_BACKUP_FILENAME = "screen-vault-backup.json";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function serializeVaultBackup(state: ScreenVaultState): string {
  return `${JSON.stringify(state, null, 2)}\n`;
}

export function parseVaultBackup(raw: string): ScreenVaultState | null {
  try {
    const value = JSON.parse(raw) as unknown;
    if (!isRecord(value) || value.version !== 1 || !Array.isArray(value.entries)) {
      return null;
    }
    return parseScreenVaultState(value);
  } catch {
    return null;
  }
}
