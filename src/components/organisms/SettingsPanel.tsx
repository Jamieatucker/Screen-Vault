"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/atoms/Button";
import { fetchAnilistAnimeList } from "@/lib/apis/anilist-list";
import { isBrowserOffline, OFFLINE_IMPORT_MESSAGE } from "@/lib/offline";
import { THEME_IDS, THEME_PALETTES, type ThemeId } from "@/lib/themes";
import { parseVaultBackup, serializeVaultBackup, VAULT_BACKUP_FILENAME } from "@/lib/vault-backup";
import type { ScreenVaultState, WatchEntry } from "@/types/media";

interface SettingsPanelProps {
  theme: ThemeId;
  onThemeChange: (theme: ThemeId) => void;
  onImport: (entries: WatchEntry[]) => { added: number; skipped: number };
  onRestore: (state: ScreenVaultState) => void;
  state: ScreenVaultState;
  storageProtected: boolean;
  ready: boolean;
}

export function SettingsPanel({
  theme,
  onThemeChange,
  onImport,
  onRestore,
  state,
  storageProtected,
  ready,
}: SettingsPanelProps) {
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleImport() {
    if (!ready || busy) {
      return;
    }
    if (isBrowserOffline()) {
      setMessage(OFFLINE_IMPORT_MESSAGE);
      return;
    }
    setBusy(true);
    setMessage(null);
    const result = await fetchAnilistAnimeList(username);
    if (!result.ok) {
      setMessage(result.error);
      setBusy(false);
      return;
    }
    const summary = onImport(result.data.entries);
    setMessage(
      `Imported ${summary.added} anime from ${result.data.userName}. ${summary.skipped} already on this device were kept.`,
    );
    setBusy(false);
  }

  function downloadBackup() {
    const blob = new Blob([serializeVaultBackup(state)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = VAULT_BACKUP_FILENAME;
    link.click();
    URL.revokeObjectURL(url);
    setBackupMessage("Downloaded a vault backup from this device.");
  }

  async function restoreBackup(file: File | undefined) {
    if (!file) {
      return;
    }
    const parsed = parseVaultBackup(await file.text());
    if (!parsed) {
      setBackupMessage("That file is not a Screen Vault backup.");
      return;
    }
    onRestore(parsed);
    setBackupMessage(`Restored ${parsed.entries.length} titles from the backup file.`);
  }

  return (
    <section className="space-y-6" aria-labelledby="settings-heading">
      <div className="text-center sm:text-left">
        <h1 id="settings-heading" className="text-2xl font-bold">
          Settings
        </h1>
        <p className="mt-1 text-sm text-lions-silver">
          Change the vault theme or import a public AniList anime list. Imported titles stay on this device for offline viewing.
        </p>
      </div>

      <section className="space-y-3 rounded-2xl border border-lions-silver/40 bg-lions-panel p-4" aria-labelledby="theme-heading">
        <h2 id="theme-heading" className="text-lg font-semibold">
          Color theme
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {THEME_IDS.map((themeId) => {
            const palette = THEME_PALETTES[themeId];
            const selected = themeId === theme;
            return (
              <button
                key={themeId}
                type="button"
                aria-pressed={selected}
                className={`min-h-16 rounded-xl border px-3 py-3 text-left text-sm font-semibold ${
                  selected ? "border-lions-white" : "border-lions-silver/50"
                }`}
                style={{ backgroundImage: palette.accentGradient, color: palette.onAccent }}
                onClick={() => onThemeChange(themeId)}
              >
                {palette.label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-lions-silver/40 bg-lions-panel p-4" aria-labelledby="import-heading">
        <h2 id="import-heading" className="text-lg font-semibold">
          Import from AniList
        </h2>
        <p className="text-sm text-lions-silver">
          Enter a public AniList username. Screen Vault maps Watching, Completed, Paused, Dropped, and Planning onto the five shelves, then saves the list in IndexedDB with a localStorage backup.
        </p>
        <label className="block text-sm text-lions-silver">
          AniList username
          <input
            className="mt-1 min-h-11 w-full rounded-lg border border-lions-silver bg-lions-navy px-3 text-lions-white"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="username"
            autoComplete="username"
          />
        </label>
        <div className="flex justify-center sm:justify-start">
          <Button className="w-full sm:w-auto" onClick={() => void handleImport()} disabled={!ready || busy}>
            {busy ? "Importing..." : "Import anime list"}
          </Button>
        </div>
        {message ? <p className="text-center text-sm text-lions-silver sm:text-left">{message}</p> : null}
      </section>

      <section className="space-y-3 rounded-2xl border border-lions-silver/40 bg-lions-panel p-4" aria-labelledby="backup-heading">
        <h2 id="backup-heading" className="text-lg font-semibold">
          Vault backup
        </h2>
        <p className="text-sm text-lions-silver">
          {storageProtected
            ? "This device is keeping the saved list from automatic browser cleanup."
            : "The browser may still clear unused site data. Download a backup so the list can be restored later."}
        </p>
        <p className="text-sm text-lions-silver">
          Clearing site data still removes the on-device list. A downloaded backup file can restore it.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-start">
          <Button className="w-full sm:w-auto" onClick={downloadBackup} disabled={!ready}>
            Download vault backup
          </Button>
          <Button
            className="w-full sm:w-auto"
            variant="ghost"
            onClick={() => fileRef.current?.click()}
            disabled={!ready}
          >
            Restore vault backup
          </Button>
        </div>
        <input
          ref={fileRef}
          className="sr-only"
          type="file"
          accept="application/json,.json"
          onChange={(event) => {
            void restoreBackup(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        {backupMessage ? <p className="text-center text-sm text-lions-silver sm:text-left">{backupMessage}</p> : null}
      </section>
    </section>
  );
}
