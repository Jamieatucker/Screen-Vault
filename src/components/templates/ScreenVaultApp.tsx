"use client";

import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { SkipLink } from "@/components/atoms/SkipLink";
import { InstallPrompt } from "@/components/molecules/InstallPrompt";
import { OfflineNotice } from "@/components/molecules/OfflineNotice";
import { AppHeader } from "@/components/organisms/AppHeader";
import { BottomTabBar } from "@/components/organisms/BottomTabBar";
import { SettingsPanel } from "@/components/organisms/SettingsPanel";
import { TrackerShell } from "@/components/templates/TrackerShell";
import {
  APP_VIEW_TITLES,
  DEFAULT_APP_VIEW,
  isMediaView,
  viewFromHash,
  type AppView,
} from "@/lib/app-view";
import { useTheme } from "@/hooks/useTheme";
import { useWatchlist } from "@/hooks/useWatchlist";

export function ScreenVaultApp() {
  const [view, setView] = useState<AppView>(DEFAULT_APP_VIEW);
  const watchlist = useWatchlist();
  const { ready, state, importEntries, importEntriesUpsert, restoreState, storageProtected } =
    watchlist;
  const { theme, setTheme } = useTheme();
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const sync = () => {
      const next = viewFromHash(window.location.hash);
      if (!window.location.hash || window.location.hash === "#stats") {
        window.location.hash = next;
      }
      setView(next);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  function openView(next: AppView) {
    window.location.hash = next;
    setView(next);
  }

  return (
    <div className="vault-app">
      <SkipLink />
      <AppHeader title={APP_VIEW_TITLES[view]} />
      <main id="main-content" className="vault-main mx-auto w-full max-w-5xl px-4 py-4">
        <OfflineNotice />
        <InstallPrompt />
        <motion.div
          key={view}
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.18 }}
        >
          {isMediaView(view) ? (
            <TrackerShell mediaType={view} watchlist={watchlist} />
          ) : (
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
          )}
        </motion.div>
      </main>
      <BottomTabBar active={view} onChange={openView} />
    </div>
  );
}
