"use client";

import { useState } from "react";
import { Button } from "@/components/atoms/Button";
import { fetchAnilistAnimeList } from "@/lib/apis/anilist-list";
import { isBrowserOffline, OFFLINE_IMPORT_MESSAGE } from "@/lib/offline";
import type { WatchEntry } from "@/types/media";

interface AnilistUsernameImportSectionProps {
  ready: boolean;
  onImport: (entries: WatchEntry[]) => { added: number; skipped: number };
}

export function AnilistUsernameImportSection({
  ready,
  onImport,
}: AnilistUsernameImportSectionProps) {
  const [username, setUsername] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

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

  return (
    <section
      className="space-y-3 rounded-2xl border border-lions-silver/40 bg-lions-panel p-4"
      aria-labelledby="import-heading"
    >
      <h2 id="import-heading" className="text-lg font-semibold">
        Import from AniList
      </h2>
      <p className="text-sm text-lions-silver">
        Enter a public AniList username. Screen Vault maps Watching, Completed, Paused, Dropped, and
        Planning onto the five shelves, then saves the list in IndexedDB with a localStorage backup.
      </p>
      <label className="block text-sm text-lions-silver">
        AniList username
        <input
          className="mt-1 min-h-11 w-full rounded-lg border border-lions-silver bg-lions-navy px-3 text-base text-lions-white"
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
  );
}
