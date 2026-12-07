import { describe, expect, it } from "vitest";
import { LEGACY_STORAGE_KEY, STORAGE_KEY } from "@/lib/constants";
import {
  entriesFor,
  moveEntry,
  readState,
  removeEntry,
  upsertEntry,
  writeState,
} from "@/lib/storage";
import { emptyState } from "@/lib/schema";
import type { MediaItem } from "@/types/media";

class MemoryStorage {
  private store = new Map<string, string>();
  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }
}

const anime: MediaItem = {
  id: "jikan:1",
  source: "jikan",
  sourceId: "1",
  mediaType: "anime",
  title: "Cowboy Bebop",
  coverUrl: null,
  season: "spring 1998",
  episodeCount: 26,
  studio: "Sunrise",
  director: null,
  rating: { source: "MAL", value: 8.75 },
  isAiring: false,
  year: 1998,
  runtimeMinutes: null,
  statusLabel: "Finished Airing",
  format: "TV",
};

describe("watchlist storage", () => {
  it("adds titles to Plan to Watch by default and keeps one row per id", () => {
    const added = upsertEntry(emptyState(), anime);
    expect(added.entries).toHaveLength(1);
    expect(added.entries[0]?.shelf).toBe("plan_to_watch");

    const again = upsertEntry(added, { ...anime, title: "Cowboy Bebop" }, "watching");
    expect(again.entries).toHaveLength(1);
    expect(again.entries[0]?.shelf).toBe("watching");
  });

  it("filters shelves, moves, and removes entries", () => {
    const watching = upsertEntry(emptyState(), anime, "watching");
    expect(entriesFor(watching, "anime", "watching")).toHaveLength(1);
    expect(entriesFor(watching, "tv", "watching")).toHaveLength(0);

    const completed = moveEntry(watching, anime.id, "completed");
    expect(completed.entries[0]?.shelf).toBe("completed");

    const removed = removeEntry(completed, anime.id);
    expect(removed.entries).toHaveLength(0);
  });

  it("recovers from invalid JSON in localStorage", () => {
    const storage = new MemoryStorage();
    storage.setItem(STORAGE_KEY, "{not-json");
    expect(readState(storage)).toEqual(emptyState());

    const state = upsertEntry(emptyState(), anime);
    writeState(storage, state);
    expect(readState(storage).entries[0]?.item.title).toBe("Cowboy Bebop");
    expect(readState(storage).entries[0]?.episodesWatched).toBe(0);
  });

  it("reads the previous localStorage backup key during the rename", () => {
    const storage = new MemoryStorage();
    const state = upsertEntry(emptyState(), anime);
    storage.setItem(LEGACY_STORAGE_KEY, JSON.stringify(state));
    expect(readState(storage).entries[0]?.item.title).toBe("Cowboy Bebop");
    expect(STORAGE_KEY).toBe("screenvault.v1");
  });
});
