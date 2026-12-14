import { describe, expect, it } from "vitest";
import { firstOccupiedShelf } from "@/lib/shelf-preference";
import type { MediaItem, WatchEntry } from "@/types/media";

function item(mediaType: MediaItem["mediaType"], id: string): MediaItem {
  return {
    id,
    source: "anilist",
    sourceId: id,
    mediaType,
    title: id,
    coverUrl: null,
    season: null,
    episodeCount: null,
    studio: null,
    director: null,
    rating: { source: "AniList", value: null },
    isAiring: null,
    year: null,
    runtimeMinutes: null,
    statusLabel: "",
    format: null,
  };
}

function entry(mediaType: MediaItem["mediaType"], shelf: WatchEntry["shelf"], id: string): WatchEntry {
  return {
    item: item(mediaType, id),
    shelf,
    addedAt: "2024-01-01T00:00:00.000Z",
    updatedAt: "2024-01-01T00:00:00.000Z",
    episodesWatched: 0,
    userRating: null,
  };
}

describe("firstOccupiedShelf", () => {
  it("falls back to watching when the media type has no titles", () => {
    expect(firstOccupiedShelf([], "anime")).toBe("watching");
    expect(
      firstOccupiedShelf([entry("tv", "completed", "t1")], "anime"),
    ).toBe("watching");
  });

  it("returns the first occupied shelf in product order", () => {
    const entries = [
      entry("anime", "plan_to_watch", "a1"),
      entry("anime", "completed", "a2"),
      entry("anime", "dropped", "a3"),
    ];
    expect(firstOccupiedShelf(entries, "anime")).toBe("completed");
  });

  it("prefers watching when it has at least one title", () => {
    const entries = [
      entry("movie", "watching", "m1"),
      entry("movie", "completed", "m2"),
    ];
    expect(firstOccupiedShelf(entries, "movie")).toBe("watching");
  });

  it("ignores other media types when choosing a shelf", () => {
    const entries = [
      entry("anime", "watching", "a1"),
      entry("tv", "plan_to_watch", "t1"),
    ];
    expect(firstOccupiedShelf(entries, "tv")).toBe("plan_to_watch");
  });
});
