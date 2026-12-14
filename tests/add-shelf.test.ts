import { describe, expect, it } from "vitest";
import { DEFAULT_SHELF } from "@/lib/constants";
import { emptyState } from "@/lib/schema";
import { entriesFor, upsertEntry } from "@/lib/storage";
import { isWatchShelf, WATCH_SHELVES, type MediaItem, type WatchShelf } from "@/types/media";

const movie: MediaItem = {
  id: "fmdb:tt0816692",
  source: "fmdb",
  sourceId: "tt0816692",
  mediaType: "movie",
  title: "Interstellar",
  coverUrl: null,
  season: "2014",
  episodeCount: 1,
  studio: null,
  director: "Christopher Nolan",
  rating: { source: "IMDb", value: 8.7 },
  isAiring: false,
  year: 2014,
  runtimeMinutes: 169,
  statusLabel: "Released",
  format: null,
};

describe("add to a chosen shelf", () => {
  it("defaults new titles to Plan to Watch", () => {
    const state = upsertEntry(emptyState(), movie);
    expect(DEFAULT_SHELF).toBe("plan_to_watch");
    expect(state.entries[0]?.shelf).toBe("plan_to_watch");
  });

  it("places a title on every supported list", () => {
    for (const shelf of WATCH_SHELVES) {
      const state = upsertEntry(emptyState(), movie, shelf);
      expect(entriesFor(state, "movie", shelf)).toHaveLength(1);
      expect(state.entries[0]?.shelf).toBe(shelf);
    }
  });

  it("rejects unknown shelf names", () => {
    expect(isWatchShelf("watching")).toBe(true);
    expect(isWatchShelf("favorites")).toBe(false);
    expect(isWatchShelf("")).toBe(false);
  });

  it("moves an already saved title onto the newly chosen list", () => {
    const first = upsertEntry(emptyState(), movie, "plan_to_watch");
    const moved = upsertEntry(first, movie, "watching" satisfies WatchShelf);
    expect(moved.entries).toHaveLength(1);
    expect(moved.entries[0]?.shelf).toBe("watching");
  });

  it("marks every known episode watched when adding straight to Completed", () => {
    const state = upsertEntry(emptyState(), movie, "completed");
    expect(state.entries[0]?.episodesWatched).toBe(1);
  });
});
