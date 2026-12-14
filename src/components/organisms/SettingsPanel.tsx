"use client";

import { AnilistJsonImportSection } from "@/components/molecules/AnilistJsonImportSection";
import { AnilistUsernameImportSection } from "@/components/molecules/AnilistUsernameImportSection";
import { ThemeSettingsSection } from "@/components/molecules/ThemeSettingsSection";
import { VaultBackupSection } from "@/components/molecules/VaultBackupSection";
import type { ThemeId } from "@/lib/themes";
import type { ScreenVaultState, WatchEntry } from "@/types/media";

interface SettingsPanelProps {
  theme: ThemeId;
  onThemeChange: (theme: ThemeId) => void;
  onImport: (entries: WatchEntry[]) => { added: number; skipped: number };
  onJsonImport: (entries: WatchEntry[]) => { added: number; updated: number };
  onRestore: (state: ScreenVaultState) => void;
  state: ScreenVaultState;
  storageProtected: boolean;
  ready: boolean;
}

export function SettingsPanel({
  theme,
  onThemeChange,
  onImport,
  onJsonImport,
  onRestore,
  state,
  storageProtected,
  ready,
}: SettingsPanelProps) {
  return (
    <section className="space-y-6" aria-labelledby="settings-heading">
      <div className="text-center sm:text-left">
        <h1 id="settings-heading" className="text-2xl font-bold">
          Settings
        </h1>
        <p className="mt-1 text-sm text-lions-silver">
          Change the vault theme, import a public AniList anime list, or upload an AniList GDPR /
          GraphQL JSON export. Imported titles stay on this device for offline viewing.
        </p>
      </div>

      <ThemeSettingsSection theme={theme} onThemeChange={onThemeChange} />
      <AnilistUsernameImportSection ready={ready} onImport={onImport} />
      <AnilistJsonImportSection ready={ready} onJsonImport={onJsonImport} />
      <VaultBackupSection
        ready={ready}
        state={state}
        storageProtected={storageProtected}
        onRestore={onRestore}
      />
    </section>
  );
}
