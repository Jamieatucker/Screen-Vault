"use client";

import { lazy, Suspense, useEffect, useState } from "react";
import { InstallPrompt } from "@/components/molecules/InstallPrompt";
import { OfflineNotice } from "@/components/molecules/OfflineNotice";
import { AppHeader } from "@/components/organisms/AppHeader";
import { MediaTabs } from "@/components/organisms/MediaTabs";
import { SettingsPanel } from "@/components/organisms/SettingsPanel";
import { TrackerShell } from "@/components/templates/TrackerShell";
import { APP_NAME, MEDIA_LABELS } from "@/lib/constants";
import { useTheme } from "@/hooks/useTheme";
import { useWatchlist } from "@/hooks/useWatchlist";
import { isMediaType, MEDIA_TYPES, type MediaType } from "@/types/media";

const StatsSection = lazy(async () => {
  const mod = await import("@/components/organisms/StatsSection");
  return { default: mod.StatsSection };
});

type AppView = MediaType | "stats" | "settings" | null;

function viewFromHash(): AppView {
  const hash = window.location.hash.replace("#", "");
  if (hash === "stats" || hash === "settings") {
    return hash;
  }
  return isMediaType(hash) ? hash : null;
}

function StatsFallback() {
  return <p className="text-center text-sm text-lions-silver">Loading watch stats...</p>;
}

export function ScreenVaultApp() {
  const [view, setView] = useState<AppView>(null);
  const watchlist = useWatchlist();
  const { ready, state, importEntries, importEntriesUpsert, restoreState, storageProtected } =
    watchlist;
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    setView(viewFromHash());
    const onHash = () => setView(viewFromHash());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  function openTab(next: MediaType) {
    window.location.hash = next;
    setView(next);
  }

  function openStats() {
    window.location.hash = "stats";
    setView("stats");
  }

  function openSettings() {
    window.location.hash = "settings";
    setView("settings");
  }

  let content = (
    <div className="space-y-6">
      <section className="rounded-2xl border border-lions-silver/40 bg-lions-panel p-5 shadow-card">
        <h1 className="text-3xl font-bold">{APP_NAME}</h1>
        <p className="mt-2 max-w-2xl text-lions-silver">
          Keep one vault of anime, TV shows, and movies. Search free catalogs, then file each title
          under Watching, Completed, On Hold, Dropped, or Plan to Watch.
        </p>
      </section>
      <MediaTabs onChange={openTab} />
      <section className="grid gap-3 sm:grid-cols-3">
        {MEDIA_TYPES.map((type) => (
          <button
            key={type}
            type="button"
            className="rounded-xl border border-lions-silver/40 bg-lions-blue px-4 py-6 text-center font-semibold text-lions-white"
            onClick={() => openTab(type)}
          >
            Open {MEDIA_LABELS[type]}
          </button>
        ))}
      </section>
      <button
        type="button"
        className="min-h-11 w-full rounded-xl border border-lions-silver bg-lions-panel px-4 py-4 text-center font-semibold text-lions-white"
        onClick={openStats}
      >
        View watch stats
      </button>
      <Suspense fallback={<StatsFallback />}>
        <StatsSection state={state} ready={ready} />
      </Suspense>
    </div>
  );

  if (view === "stats") {
    content = (
      <div className="space-y-6">
        <MediaTabs onChange={openTab} />
        <Suspense fallback={<StatsFallback />}>
          <StatsSection state={state} ready={ready} />
        </Suspense>
      </div>
    );
  } else if (view === "settings") {
    content = (
      <div className="space-y-6">
        <MediaTabs onChange={openTab} />
        <SettingsPanel
          theme={theme}
          onThemeChange={setTheme}
          onImport={importEntries}
          onJsonImport={importEntriesUpsert}
          onRestore={restoreState}
          state={state}
          storageProtected={storageProtected}
          ready={ready}
        />
      </div>
    );
  } else if (view) {
    content = (
      <TrackerShell
        key={view}
        mediaType={view}
        onMediaTypeChange={openTab}
        watchlist={watchlist}
      />
    );
  }

  return (
    <>
      <AppHeader
        onOpenStats={openStats}
        onOpenSettings={openSettings}
        statsActive={view === "stats"}
        settingsActive={view === "settings"}
      />
      <main className="mx-auto max-w-5xl px-4 py-6">
        <OfflineNotice />
        <InstallPrompt />
        {content}
      </main>
    </>
  );
}
