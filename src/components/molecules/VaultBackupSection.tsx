"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/atoms/Button";
import { parseVaultBackup, serializeVaultBackup, VAULT_BACKUP_FILENAME } from "@/lib/vault-backup";
import type { ScreenVaultState } from "@/types/media";

interface VaultBackupSectionProps {
  ready: boolean;
  state: ScreenVaultState;
  storageProtected: boolean;
  onRestore: (state: ScreenVaultState) => void;
}

export function VaultBackupSection({
  ready,
  state,
  storageProtected,
  onRestore,
}: VaultBackupSectionProps) {
  const [backupMessage, setBackupMessage] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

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
    <section
      className="space-y-3 rounded-2xl border border-lions-silver/40 bg-lions-panel p-4"
      aria-labelledby="backup-heading"
    >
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
      {backupMessage ? (
        <p className="text-center text-sm text-lions-silver sm:text-left">{backupMessage}</p>
      ) : null}
    </section>
  );
}
