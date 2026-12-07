import { describe, expect, it } from "vitest";
import { clampEpisodeProgress, isSeriesComplete, nextProgress } from "@/lib/progress";
import { emptyState } from "@/lib/schema";
import { setEpisodeProgress, upsertEntry } from "@/lib/storage";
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

describe("episode progress", () => {
  it("clamps watched counts to the known episode total", () => {
    expect(clampEpisodeProgress(-3, 26)).toBe(0);
    expect(clampEpisodeProgress(12.8, 26)).toBe(12);
    expect(clampEpisodeProgress(40, 26)).toBe(26);
    expect(nextProgress(25, 1, 26)).toBe(26);
  });

  it("treats a series as complete only when the episode count is known", () => {
    expect(isSeriesComplete(26, 26)).toBe(true);
    expect(isSeriesComplete(10, null)).toBe(false);
  });

  it("stores progress on the matching watch entry", () => {
    const state = upsertEntry(emptyState(), anime, "watching");
    const next = setEpisodeProgress(state, anime.id, 4);
    expect(next.entries[0]?.episodesWatched).toBe(4);
  });
});
