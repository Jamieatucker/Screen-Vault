import { describe, expect, it } from "vitest";
import {
  anilistScoreToTen,
  anilistStatusToShelf,
  collectAnilistEntries,
  mapAnilistListEntry,
  mergeImportedEntries,
  upsertImportedEntries,
} from "@/lib/anilist-import";
import { emptyState } from "@/lib/schema";
import { upsertEntry } from "@/lib/storage";
import type { WatchEntry } from "@/types/media";

const media = {
  id: 20,
  idMal: 20,
  title: { english: "Naruto", romaji: "NARUTO" },
  coverImage: { large: "https://example.com/naruto.jpg" },
  episodes: 220,
  season: "FALL",
  seasonYear: 2002,
  averageScore: 80,
  status: "FINISHED",
  format: "TV",
  studios: { nodes: [{ name: "Studio Pierrot" }] },
};

describe("AniList import mapping", () => {
  it("maps AniList list statuses onto Screen Vault shelves", () => {
    expect(anilistStatusToShelf("CURRENT")).toBe("watching");
    expect(anilistStatusToShelf("REPEATING")).toBe("watching");
    expect(anilistStatusToShelf("COMPLETED")).toBe("completed");
    expect(anilistStatusToShelf("PAUSED")).toBe("on_hold");
    expect(anilistStatusToShelf("DROPPED")).toBe("dropped");
    expect(anilistStatusToShelf("PLANNING")).toBe("plan_to_watch");
    expect(anilistStatusToShelf("UNKNOWN")).toBe("plan_to_watch");
  });

  it("converts every AniList score format onto a 1-10 scale", () => {
    expect(anilistScoreToTen(85, "POINT_100")).toBe(8.5);
    expect(anilistScoreToTen(8.5, "POINT_10_DECIMAL")).toBe(8.5);
    expect(anilistScoreToTen(8, "POINT_10")).toBe(8);
    expect(anilistScoreToTen(4, "POINT_5")).toBe(8);
    expect(anilistScoreToTen(3, "POINT_3")).toBe(10);
    expect(anilistScoreToTen(0, "POINT_10")).toBeNull();
    expect(anilistScoreToTen("8", "POINT_10")).toBeNull();
  });

  it("maps a list entry with progress and a personal score", () => {
    const entry = mapAnilistListEntry(
      { status: "CURRENT", score: 9, progress: 12, media },
      "POINT_10",
    );
    expect(entry?.item.title).toBe("Naruto");
    expect(entry?.item.season).toBe("Fall 2002");
    expect(entry?.shelf).toBe("watching");
    expect(entry?.episodesWatched).toBe(12);
    expect(entry?.userRating).toBe(9);
  });

  it("skips incomplete list rows and duplicate media ids", () => {
    const entries = collectAnilistEntries(
      {
        lists: [
          {
            entries: [
              { status: "COMPLETED", score: 8, progress: 220, media },
              { status: "COMPLETED", score: 8, progress: 220, media },
              { status: "CURRENT", media: { title: {} } },
            ],
          },
        ],
      },
      "POINT_10",
    );
    expect(entries).toHaveLength(1);
    expect(entries[0]?.shelf).toBe("completed");
  });

  it("adds new imported titles and keeps existing local rows", () => {
    const local = upsertEntry(emptyState(), {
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
      rating: { source: "MAL", value: 8 },
      isAiring: false,
      year: 2002,
      runtimeMinutes: null,
      statusLabel: "Finished Airing",
      format: "TV",
    }).entries;

    const imported: WatchEntry[] = [
      mapAnilistListEntry({ status: "PLANNING", score: 0, progress: 0, media }, "POINT_10")!,
      mapAnilistListEntry(
        {
          status: "CURRENT",
          score: 7,
          progress: 3,
          media: { ...media, id: 21, idMal: 21, title: { english: "One Piece" } },
        },
        "POINT_10",
      )!,
    ];

    const merged = mergeImportedEntries(local, imported);
    expect(merged.added).toBe(1);
    expect(merged.skipped).toBe(1);
    expect(merged.entries.map((entry) => entry.item.title)).toEqual(["One Piece", "Naruto"]);
    expect(merged.entries[1]?.shelf).toBe("plan_to_watch");
  });

  it("returns an empty list for malformed collections", () => {
    expect(collectAnilistEntries(null, "POINT_10")).toEqual([]);
    expect(collectAnilistEntries({ lists: "nope" }, "POINT_10")).toEqual([]);
  });

  it("upserts imported anime over local matches and counts additions", () => {
    const local = mapAnilistListEntry(
      { status: "PLANNING", score: 0, progress: 1, media },
      "POINT_10",
    )!;
    const imported: WatchEntry[] = [
      mapAnilistListEntry({ status: "CURRENT", score: 8, progress: 40, media }, "POINT_10")!,
      mapAnilistListEntry(
        {
          status: "PLANNING",
          score: 0,
          progress: 0,
          media: { ...media, id: 21, idMal: 21, title: { english: "One Piece" } },
        },
        "POINT_10",
      )!,
    ];
    const merged = upsertImportedEntries(
      [{ ...local, addedAt: "2018-01-01T00:00:00.000Z" }],
      imported,
    );
    expect(merged.updated).toBe(1);
    expect(merged.added).toBe(1);
    expect(merged.entries.find((entry) => entry.item.title === "Naruto")?.shelf).toBe("watching");
    expect(merged.entries.find((entry) => entry.item.title === "Naruto")?.addedAt).toBe(
      "2018-01-01T00:00:00.000Z",
    );
  });
});
