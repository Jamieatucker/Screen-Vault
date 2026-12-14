import { DEFAULT_SHELF, LEGACY_STORAGE_KEY, STORAGE_KEY } from "@/lib/constants";
import { progressForShelf } from "@/lib/progress";
import { emptyState, parseScreenVaultState } from "@/lib/schema";
import type { MediaItem, MediaType, WatchEntry, ScreenVaultState, WatchShelf } from "@/types/media";

function nowIso(): string {
  return new Date().toISOString();
}

export function readState(storage: Pick<Storage, "getItem"> | null): ScreenVaultState {
  if (!storage) {
    return emptyState();
  }

  const raw = storage.getItem(STORAGE_KEY) ?? storage.getItem(LEGACY_STORAGE_KEY);
  if (!raw) {
    return emptyState();
  }

  try {
    return parseScreenVaultState(JSON.parse(raw) as unknown);
  } catch {
    return emptyState();
  }
}

export function writeState(
  storage: Pick<Storage, "setItem"> | null,
  state: ScreenVaultState,
): void {
  if (!storage) {
    return;
  }
  storage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function upsertEntry(
  state: ScreenVaultState,
  item: MediaItem,
  shelf: WatchShelf = DEFAULT_SHELF,
): ScreenVaultState {
  const timestamp = nowIso();
  const existing = state.entries.find((entry) => entry.item.id === item.id);

  if (existing) {
    return {
      version: 1,
      entries: state.entries.map((entry) =>
        entry.item.id === item.id
          ? {
              ...entry,
              item,
              shelf,
              updatedAt: timestamp,
              episodesWatched: progressForShelf(shelf, item.episodeCount, entry.episodesWatched),
            }
          : entry,
      ),
    };
  }

  const next: WatchEntry = {
    item,
    shelf,
    addedAt: timestamp,
    updatedAt: timestamp,
    episodesWatched: progressForShelf(shelf, item.episodeCount, 0),
    userRating: null,
  };

  return { version: 1, entries: [next, ...state.entries] };
}

export function moveEntry(
  state: ScreenVaultState,
  itemId: string,
  shelf: WatchShelf,
): ScreenVaultState {
  const timestamp = nowIso();
  return {
    version: 1,
    entries: state.entries.map((entry) =>
      entry.item.id === itemId
        ? {
            ...entry,
            shelf,
            updatedAt: timestamp,
            episodesWatched: progressForShelf(shelf, entry.item.episodeCount, entry.episodesWatched),
          }
        : entry,
    ),
  };
}

export function removeEntry(state: ScreenVaultState, itemId: string): ScreenVaultState {
  return {
    version: 1,
    entries: state.entries.filter((entry) => entry.item.id !== itemId),
  };
}

export function entriesFor(
  state: ScreenVaultState,
  mediaType: MediaType,
  shelf: WatchShelf,
): WatchEntry[] {
  return state.entries.filter(
    (entry) => entry.item.mediaType === mediaType && entry.shelf === shelf,
  );
}

export function findEntry(state: ScreenVaultState, itemId: string): WatchEntry | undefined {
  return state.entries.find((entry) => entry.item.id === itemId);
}

export function setUserRating(
  state: ScreenVaultState,
  itemId: string,
  userRating: number | null,
): ScreenVaultState {
  const timestamp = nowIso();
  return {
    version: 1,
    entries: state.entries.map((entry) =>
      entry.item.id === itemId ? { ...entry, userRating, updatedAt: timestamp } : entry,
    ),
  };
}

export function setEpisodeProgress(
  state: ScreenVaultState,
  itemId: string,
  episodesWatched: number,
): ScreenVaultState {
  const timestamp = nowIso();
  return {
    version: 1,
    entries: state.entries.map((entry) =>
      entry.item.id === itemId
        ? { ...entry, episodesWatched, updatedAt: timestamp }
        : entry,
    ),
  };
}
