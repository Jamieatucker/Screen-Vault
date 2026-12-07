import { describe, expect, it } from "vitest";
import { isMediaItem, parseScreenVaultState } from "@/lib/schema";
import type { MediaItem } from "@/types/media";

const validItem: MediaItem = {
  id: "jikan:1",
  source: "jikan",
  sourceId: "1",
  mediaType: "anime",
  title: "Cowboy Bebop",
  coverUrl: "https://example.com/bebop.jpg",
  season: "spring 1998",
  episodeCount: 26,
  studio: "Sunrise",
  director: null,
  rating: { source: "MAL", value: 8.75 },
  isAiring: false,
  year: 1998,
  runtimeMinutes: 24,
  statusLabel: "Finished Airing",
  format: "TV",
};

describe("schema", () => {
  it("accepts a complete MediaItem", () => {
    expect(isMediaItem(validItem)).toBe(true);
  });

  it("rejects items missing the uniform rating object", () => {
    expect(isMediaItem({ ...validItem, rating: 8.75 })).toBe(false);
  });

  it("drops corrupt storage payloads instead of throwing", () => {
    expect(parseScreenVaultState({ version: 1, entries: [{ nope: true }] })).toEqual({
      version: 1,
      entries: [],
    });
    expect(parseScreenVaultState("bad")).toEqual({ version: 1, entries: [] });
  });

  it("fills missing episode progress on legacy entries", () => {
    const { format: _legacyFormat, ...legacyItem } = validItem;
    const parsed = parseScreenVaultState({
      version: 1,
      entries: [
        {
          item: legacyItem,
          shelf: "watching",
          addedAt: "2026-01-01T00:00:00.000Z",
          updatedAt: "2026-01-01T00:00:00.000Z",
        },
      ],
    });
    expect(parsed.entries[0]?.episodesWatched).toBe(0);
    expect(parsed.entries[0]?.userRating).toBeNull();
    expect(parsed.entries[0]?.item.format).toBeNull();
  });

  it("keeps a valid personal rating and clamps out-of-range scores", () => {
    const parsed = parseScreenVaultState({
      version: 1,
      entries: [
        {
          item: { ...validItem, format: "TV" },
          shelf: "completed",
          addedAt: "2026-01-01T00:00:00.000Z",
          updatedAt: "2026-01-01T00:00:00.000Z",
          episodesWatched: 26,
          userRating: 12,
        },
      ],
    });
    expect(parsed.entries[0]?.userRating).toBe(10);
    expect(parsed.entries[0]?.item.format).toBe("TV");
  });
});
