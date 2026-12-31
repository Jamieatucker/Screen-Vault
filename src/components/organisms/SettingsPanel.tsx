"use client";

import { lazy, Suspense } from "react";
import { AnilistJsonImportSection } from "@/components/molecules/AnilistJsonImportSection";
import { AnilistUsernameImportSection } from "@/components/molecules/AnilistUsernameImportSection";
import { ThemeSettingsSection } from "@/components/molecules/ThemeSettingsSection";
import { VaultBackupSection } from "@/components/molecules/VaultBackupSection";
import type { ThemeId } from "@/lib/themes";
import type { ScreenVaultState, WatchEntry } from "@/types/media";

const StatsSection = lazy(async () => {
  const mod = await import("@/components/organisms/StatsSection");
  return { default: mod.StatsSection };
});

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
        <h2 id="settings-heading" className="text-2xl font-bold">
          Settings
        </h2>
        <p className="mt-1 text-sm text-lions-silver">
          Change the vault theme, review watch stats, import a public AniList anime list, or upload
          an AniList GDPR / GraphQL JSON export. Imported titles stay on this device for offline
          viewing.
        </p>
      </div>

      <ThemeSettingsSection theme={theme} onThemeChange={onThemeChange} />
      <Suspense fallback={<p className="text-center text-sm text-lions-silver">Loading watch stats...</p>}>
        <StatsSection state={state} ready={ready} />
      </Suspense>
      <AnilistUsernameImportSection ready={ready} onImport={onImport} />
      <AnilistJsonImportSection ready={ready} onJsonImport={onJsonImport} />
      <VaultBackupSection
        ready={ready}
        state={state}
        storageProtected={storageProtected}
        onRestore={onRestore}
      />
      <p className="text-xs text-lions-silver">
        Catalog data from Jikan or Tenrai, TV Maze, and Free Movie DB. Movie details may come from
        Wikipedia and Wikidata when Free Movie DB is down. TV Maze data is CC BY-SA.
      </p>
    </section>
  );
}
