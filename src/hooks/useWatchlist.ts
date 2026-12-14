"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DEFAULT_SHELF } from "@/lib/constants";
import { loadPersistedState, savePersistedState } from "@/lib/idb";
import { requestPersistentStorage } from "@/lib/offline";
import { isSeriesComplete, nextProgress } from "@/lib/progress";
import { clampUserRating } from "@/lib/ratings";
import { emptyState } from "@/lib/schema";
import { mergeImportedEntries, upsertImportedEntries } from "@/lib/anilist-import";
import {
  entriesFor,
  findEntry,
  moveEntry,
  removeEntry,
  setEpisodeProgress,
  setUserRating,
  upsertEntry,
} from "@/lib/storage";
import type { MediaItem, MediaType, WatchEntry, ScreenVaultState, WatchShelf } from "@/types/media";

export function useWatchlist() {
  const [state, setState] = useState<ScreenVaultState>(emptyState);
  const [ready, setReady] = useState(false);
  const [storageProtected, setStorageProtected] = useState(false);
  const stateRef = useRef(state);
  const readyRef = useRef(false);
  stateRef.current = state;

  useEffect(() => {
    let cancelled = false;
    const protect = () => {
      void requestPersistentStorage().then((granted) => {
        if (!cancelled) {
          setStorageProtected(granted);
        }
      });
    };
    protect();
    window.addEventListener("pointerdown", protect, { once: true });
    void loadPersistedState(window.localStorage).then((loaded) => {
      if (cancelled) {
        return;
      }
      stateRef.current = loaded;
      setState(loaded);
      readyRef.current = true;
      setReady(true);
      void savePersistedState(window.localStorage, loaded);
    });

    const flush = () => {
      if (!readyRef.current) {
        return;
      }
      void savePersistedState(window.localStorage, stateRef.current, { allowEmpty: true });
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        flush();
      }
    };
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      cancelled = true;
      window.removeEventListener("pointerdown", protect);
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const persist = useCallback((updater: (current: ScreenVaultState) => ScreenVaultState) => {
    const next = updater(stateRef.current);
    stateRef.current = next;
    setState(next);
    void savePersistedState(window.localStorage, next, { allowEmpty: true });
  }, []);

  const addItem = useCallback(
    (item: MediaItem, shelf: WatchShelf = DEFAULT_SHELF) => {
      persist((current) => upsertEntry(current, item, shelf));
    },
    [persist],
  );

  const changeShelf = useCallback(
    (itemId: string, shelf: WatchShelf) => {
      persist((current) => moveEntry(current, itemId, shelf));
    },
    [persist],
  );

  const deleteItem = useCallback(
    (itemId: string) => {
      persist((current) => removeEntry(current, itemId));
    },
    [persist],
  );

  const rateItem = useCallback(
    (itemId: string, rating: number | null) => {
      persist((current) => setUserRating(current, itemId, clampUserRating(rating)));
    },
    [persist],
  );

  const changeProgress = useCallback(
    (itemId: string, delta: number) => {
      persist((current) => {
        const entry = findEntry(current, itemId);
        if (!entry) {
          return current;
        }
        const watched = nextProgress(entry.episodesWatched, delta, entry.item.episodeCount);
        let next = setEpisodeProgress(current, itemId, watched);
        if (delta > 0 && entry.shelf === "plan_to_watch") {
          next = moveEntry(next, itemId, "watching");
        }
        if (
          isSeriesComplete(watched, entry.item.episodeCount) &&
          (entry.shelf === "watching" || entry.shelf === "plan_to_watch")
        ) {
          next = moveEntry(next, itemId, "completed");
        }
        return next;
      });
    },
    [persist],
  );

  const list = useCallback(
    (mediaType: MediaType, shelf: WatchShelf): WatchEntry[] => entriesFor(state, mediaType, shelf),
    [state],
  );

  const get = useCallback((itemId: string) => findEntry(state, itemId), [state]);

  const importEntries = useCallback(
    (imported: WatchEntry[]) => {
      let summary = { added: 0, skipped: 0 };
      persist((current) => {
        const merged = mergeImportedEntries(current.entries, imported);
        summary = { added: merged.added, skipped: merged.skipped };
        return { version: 1, entries: merged.entries };
      });
      return summary;
    },
    [persist],
  );

  const importEntriesUpsert = useCallback(
    (imported: WatchEntry[]) => {
      let summary = { added: 0, updated: 0 };
      persist((current) => {
        const merged = upsertImportedEntries(current.entries, imported);
        summary = { added: merged.added, updated: merged.updated };
        return { version: 1, entries: merged.entries };
      });
      return summary;
    },
    [persist],
  );

  const restoreState = useCallback(
    (next: ScreenVaultState) => {
      persist(() => next);
    },
    [persist],
  );

  return {
    ready,
    state,
    storageProtected,
    addItem,
    changeShelf,
    changeProgress,
    deleteItem,
    rateItem,
    importEntries,
    importEntriesUpsert,
    restoreState,
    list,
    get,
  };
}
