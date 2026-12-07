import { describe, expect, it } from "vitest";
import { clampUserRating, describeRatingComparison, ratingDelta } from "@/lib/ratings";
import { emptyState } from "@/lib/schema";
import { setUserRating, upsertEntry } from "@/lib/storage";
import type { MediaItem } from "@/types/media";

const anime: MediaItem = {
  id: "jikan:20",
  source: "jikan",
  sourceId: "20",
  mediaType: "anime",
  title: "Naruto",
  coverUrl: null,
  season: "Fall 2002",
  episodeCount: 220,
  studio: "Studio Pierrot",
  director: null,
  rating: { source: "MAL", value: 8.0 },
  isAiring: false,
  year: 2002,
  runtimeMinutes: 23,
  statusLabel: "Finished Airing",
  format: "TV",
};

describe("personal ratings", () => {
  it("clamps ratings onto the 1-10 half-step scale", () => {
    expect(clampUserRating(8.3)).toBe(8.5);
    expect(clampUserRating(0)).toBe(1);
    expect(clampUserRating(11)).toBe(10);
    expect(clampUserRating("7.5")).toBe(7.5);
  });

  it("treats missing or invalid ratings as unrated", () => {
    expect(clampUserRating(null)).toBeNull();
    expect(clampUserRating(undefined)).toBeNull();
    expect(clampUserRating("nope")).toBeNull();
    expect(clampUserRating(Number.NaN)).toBeNull();
  });

  it("compares a personal score with MAL or critic scores", () => {
    expect(ratingDelta(9, 8)).toBe(1);
    expect(ratingDelta(7.5, 8)).toBe(-0.5);
    expect(ratingDelta(null, 8)).toBeNull();
    expect(describeRatingComparison(9, 8, "MAL")).toBe("You 9 · 1 above 8 MAL");
    expect(describeRatingComparison(8, 8, "IMDb")).toBe("You 8 · matches 8 IMDb");
    expect(describeRatingComparison(null, null, "MAL")).toBe("No personal rating yet");
    expect(describeRatingComparison(8.5, null, "TVMaze")).toBe("You 8.5 · catalog unrated");
  });

  it("stores and clears a personal rating without dropping the catalog score", () => {
    const saved = upsertEntry(emptyState(), anime, "completed");
    expect(saved.entries[0]?.userRating).toBeNull();

    const rated = setUserRating(saved, anime.id, 9);
    expect(rated.entries[0]?.userRating).toBe(9);
    expect(rated.entries[0]?.item.rating.value).toBe(8);

    const cleared = setUserRating(rated, anime.id, null);
    expect(cleared.entries[0]?.userRating).toBeNull();
  });

  it("keeps the personal rating when the same title is added again", () => {
    const rated = setUserRating(upsertEntry(emptyState(), anime, "watching"), anime.id, 8.5);
    const again = upsertEntry(rated, { ...anime, title: "Naruto" }, "completed");
    expect(again.entries).toHaveLength(1);
    expect(again.entries[0]?.shelf).toBe("completed");
    expect(again.entries[0]?.userRating).toBe(8.5);
  });
});
