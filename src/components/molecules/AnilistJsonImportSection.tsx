"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/atoms/Button";
import { processAnilistAnimeListJson } from "@/lib/anilist-json-import";
import type { WatchEntry } from "@/types/media";

interface AnilistJsonImportSectionProps {
  ready: boolean;
  onJsonImport: (entries: WatchEntry[]) => { added: number; updated: number };
}

export function AnilistJsonImportSection({ ready, onJsonImport }: AnilistJsonImportSectionProps) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  async function handleJsonImport(file: File | undefined) {
    if (!file || !ready || busy) {
      return;
    }
    setBusy(true);
    setMessage(null);
    const result = await processAnilistAnimeListJson(await file.text(), {
      byteLength: file.size,
    });
    if (!result.ok) {
      setMessage(result.error);
      setBusy(false);
      return;
    }
    const summary = onJsonImport(result.data.entries);
    const label = result.data.user.name ?? `id ${result.data.user.id}`;
    setMessage(
      `Updated anime from ${label}: ${summary.added} added, ${summary.updated} updated.`,
    );
    setBusy(false);
  }

  return (
    <section
      className="space-y-3 rounded-2xl border border-lions-silver/40 bg-lions-panel p-4"
      aria-labelledby="json-import-heading"
    >
      <h2 id="json-import-heading" className="text-lg font-semibold">
        Import AniList JSON
      </h2>
      <p className="text-sm text-lions-silver">
        Upload an AniList GDPR data download (`user` + `lists`) or a saved GraphQL MediaListCollection
        response. Matching titles on this device are updated. GDPR files need the network once for
        titles and covers. Denylisted AniList accounts are refused.
      </p>
      <div className="flex justify-center sm:justify-start">
        <Button
          className="w-full sm:w-auto"
          onClick={() => fileRef.current?.click()}
          disabled={!ready || busy}
        >
          {busy ? "Importing..." : "Upload AniList JSON"}
        </Button>
      </div>
      <input
        ref={fileRef}
        className="sr-only"
        type="file"
        accept="application/json,.json"
        onChange={(event) => {
          void handleJsonImport(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      {message ? <p className="text-center text-sm text-lions-silver sm:text-left">{message}</p> : null}
    </section>
  );
}
