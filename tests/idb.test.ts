import { describe, expect, it } from "vitest";
import { choosePersistedState } from "@/lib/idb";
import { emptyState } from "@/lib/schema";
import { upsertEntry } from "@/lib/storage";
import type { MediaItem } from "@/types/media";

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

describe("IndexedDB persistence helpers", () => {
  it("falls back to localStorage when IndexedDB has no record", () => {
    const legacy = upsertEntry(emptyState(), anime);
    expect(choosePersistedState(undefined, legacy).entries).toHaveLength(1);
  });

  it("keeps IndexedDB data when it already has entries", () => {
    const legacy = upsertEntry(emptyState(), anime);
    const stored = upsertEntry(emptyState(), { ...anime, id: "jikan:2", sourceId: "2", title: "Naruto" });
    expect(choosePersistedState(stored, legacy).entries[0]?.item.title).toBe("Naruto");
  });

  it("migrates localStorage when IndexedDB exists but is empty", () => {
    const legacy = upsertEntry(emptyState(), anime);
    expect(choosePersistedState(emptyState(), legacy).entries[0]?.item.title).toBe("Cowboy Bebop");
  });
});
