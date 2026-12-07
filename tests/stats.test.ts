import { describe, expect, it } from "vitest";
import { emptyState } from "@/lib/schema";
import { mediaTypeBarData, shelfPieData, summarizeWatchStats, watchedBarData } from "@/lib/stats";
import { moveEntry, setUserRating, upsertEntry } from "@/lib/storage";
import type { MediaItem } from "@/types/media";

function item(id: string, mediaType: MediaItem["mediaType"], title: string): MediaItem {
  return {
    id,
    source: mediaType === "tv" ? "tvmaze" : mediaType === "movie" ? "fmdb" : "jikan",
    sourceId: id,
    mediaType,
    title,
    coverUrl: null,
    season: null,
    episodeCount: 1,
    studio: null,
    director: null,
    rating: { source: mediaType === "movie" ? "IMDb" : mediaType === "tv" ? "TVMaze" : "MAL", value: 8 },
    isAiring: false,
    year: 2002,
    runtimeMinutes: null,
    statusLabel: "Finished",
    format: mediaType === "anime" ? "TV" : null,
  };
}

describe("watch stats", () => {
  it("returns zeros for an empty scroll", () => {
    const stats = summarizeWatchStats(emptyState());
    expect(stats.total).toBe(0);
    expect(stats.byMediaType).toEqual({ anime: 0, tv: 0, movie: 0 });
    expect(stats.averageUserRating).toBeNull();
    expect(shelfPieData(stats)).toEqual([]);
    expect(mediaTypeBarData(stats).every((datum) => datum.value === 0)).toBe(true);
  });

  it("counts anime, TV, and movies across shelves", () => {
    let state = upsertEntry(emptyState(), item("jikan:1", "anime", "Naruto"), "watching");
    state = upsertEntry(state, item("jikan:2", "anime", "Cowboy Bebop"), "completed");
    state = upsertEntry(state, item("tvmaze:169", "tv", "Breaking Bad"), "watching");
    state = upsertEntry(state, item("fmdb:tt0816692", "movie", "Interstellar"), "plan_to_watch");
    state = setUserRating(state, "jikan:2", 9);
    state = setUserRating(state, "tvmaze:169", 8);

    const stats = summarizeWatchStats(state);
    expect(stats.total).toBe(4);
    expect(stats.byMediaType).toEqual({ anime: 2, tv: 1, movie: 1 });
    expect(stats.byShelf.watching).toBe(2);
    expect(stats.byShelf.completed).toBe(1);
    expect(stats.byShelf.plan_to_watch).toBe(1);
    expect(stats.watchedByMediaType).toEqual({ anime: 2, tv: 1, movie: 0 });
    expect(stats.ratedCount).toBe(2);
    expect(stats.averageUserRating).toBe(8.5);
    expect(watchedBarData(stats).find((datum) => datum.key === "movie")?.value).toBe(0);
    expect(shelfPieData(stats).map((datum) => datum.key)).toEqual([
      "watching",
      "completed",
      "plan_to_watch",
    ]);
  });

  it("moves a title into the watched counts after it is completed", () => {
    const planned = upsertEntry(emptyState(), item("fmdb:tt1", "movie", "Dune"), "plan_to_watch");
    expect(summarizeWatchStats(planned).watchedByMediaType.movie).toBe(0);

    const completed = moveEntry(planned, "fmdb:tt1", "completed");
    expect(summarizeWatchStats(completed).watchedByMediaType.movie).toBe(1);
    expect(summarizeWatchStats(completed).completed).toBe(1);
  });
});
