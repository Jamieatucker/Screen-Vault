import { describe, expect, it, vi } from "vitest";
import { mapAnilistListEntry, upsertImportedEntries } from "@/lib/anilist-import";
import {
  ANILIST_BANNED_USER_IDS,
  ANILIST_BANNED_USERNAMES,
  ANILIST_JSON_MAX_BYTES,
  assertAnilistJsonByteLength,
  isAnilistAccountBanned,
  parseAnilistAnimeListJson,
  processAnilistAnimeListJson,
} from "@/lib/anilist-json-import";
import { collectGdprAnimeRows, gdprStatusCodeToName, gdprStatusToShelf } from "@/lib/anilist-gdpr";
import {
  loadMergedAnilistDenylist,
  mergeAnilistDenylists,
  localAnilistDenylist,
} from "@/lib/anilist-denylist";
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

const secondMedia = {
  ...media,
  id: 21,
  idMal: 21,
  title: { english: "One Piece", romaji: "ONE PIECE" },
};

function graphqlEnvelope(user: { id?: number; name?: string }, entries: unknown[]) {
  return JSON.stringify({
    data: {
      User: {
        id: user.id ?? 42,
        name: user.name ?? "vault_fan",
        mediaListOptions: { scoreFormat: "POINT_10" },
      },
      MediaListCollection: {
        lists: [{ name: "Watching", status: "CURRENT", entries }],
      },
    },
  });
}

function gdprEnvelope(overrides?: {
  id?: number;
  display_name?: string;
  user_name?: string;
  lists?: unknown[];
}) {
  return JSON.stringify({
    user: {
      id: overrides?.id ?? 42,
      user_name: overrides?.user_name ?? "fan@example.com",
      display_name: overrides?.display_name ?? "vault_fan",
      score_type: 4,
    },
    lists: overrides?.lists ?? [
      {
        id: 1,
        series_type: 0,
        series_id: 20,
        status: 2,
        score: 85,
        progress: 220,
      },
      {
        id: 2,
        series_type: 1,
        series_id: 99,
        status: 2,
        score: 70,
        progress: 10,
      },
    ],
    activity: [],
    favourites: [],
  });
}

describe("AniList JSON import", () => {
  it("parses a GraphQL envelope and maps anime entries", () => {
    const raw = graphqlEnvelope(
      { id: 7, name: "vault_fan" },
      [{ status: "CURRENT", score: 9, progress: 12, media }],
    );
    const result = parseAnilistAnimeListJson(raw);
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.data.format).toBe("graphql");
    expect(result.data.needsMediaEnrichment).toBe(false);
    expect(result.data.user.name).toBe("vault_fan");
    expect(result.data.entries).toHaveLength(1);
    expect(result.data.entries[0]?.item.title).toBe("Naruto");
  });

  it("parses an AniList GDPR export and collects anime rows only", () => {
    const raw = gdprEnvelope();
    const result = parseAnilistAnimeListJson(raw);
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.data.format).toBe("gdpr");
    expect(result.data.needsMediaEnrichment).toBe(true);
    expect(result.data.user.name).toBe("vault_fan");
    expect(result.data.gdprRows).toHaveLength(1);
    expect(result.data.gdprRows[0]?.mediaId).toBe(20);
    expect(result.data.gdprRows[0]?.status).toBe("COMPLETED");
    expect(result.data.scoreFormat).toBe("POINT_100");
  });

  it("maps GDPR status codes onto shelves", () => {
    expect(gdprStatusCodeToName(0)).toBe("CURRENT");
    expect(gdprStatusCodeToName(1)).toBe("PLANNING");
    expect(gdprStatusCodeToName(2)).toBe("COMPLETED");
    expect(gdprStatusToShelf(0)).toBe("watching");
    expect(gdprStatusToShelf(4)).toBe("on_hold");
  });

  it("accepts a bare User + MediaListCollection payload", () => {
    const raw = JSON.stringify({
      User: { id: 7, name: "vault_fan", mediaListOptions: { scoreFormat: "POINT_100" } },
      MediaListCollection: {
        lists: [{ entries: [{ status: "COMPLETED", score: 85, progress: 220, media }] }],
      },
    });
    const result = parseAnilistAnimeListJson(raw);
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }
    expect(result.data.scoreFormat).toBe("POINT_100");
    expect(result.data.entries[0]?.userRating).toBe(8.5);
  });

  it("rejects invalid JSON, oversized files, and unknown shapes", () => {
    expect(parseAnilistAnimeListJson("{").ok).toBe(false);
    expect(parseAnilistAnimeListJson("{}").ok).toBe(false);
    expect(assertAnilistJsonByteLength(ANILIST_JSON_MAX_BYTES + 1).ok).toBe(false);
    expect(assertAnilistJsonByteLength(12).ok).toBe(true);
  });

  it("rejects JSON with a user but no mappable anime entries", () => {
    const raw = graphqlEnvelope({ name: "vault_fan" }, [{ status: "CURRENT", media: { title: {} } }]);
    const result = parseAnilistAnimeListJson(raw);
    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.error).toContain("No anime entries");
  });

  it("refuses denylisted usernames case-insensitively", () => {
    const bannedName = ANILIST_BANNED_USERNAMES[0]!;
    expect(isAnilistAccountBanned({ id: 1, name: bannedName.toUpperCase() })).toBe(true);

    const result = parseAnilistAnimeListJson(
      graphqlEnvelope({ name: bannedName.toUpperCase() }, [
        { status: "PLANNING", score: 0, progress: 0, media },
      ]),
    );
    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.error).toContain("banned");
  });

  it("refuses denylisted user ids including GDPR exports", () => {
    const bannedId = ANILIST_BANNED_USER_IDS[0]!;
    expect(isAnilistAccountBanned({ id: bannedId, name: "anyone" })).toBe(true);

    const result = parseAnilistAnimeListJson(gdprEnvelope({ id: bannedId, display_name: "anyone" }));
    expect(result.ok).toBe(false);
    if (result.ok) {
      return;
    }
    expect(result.error).toContain("banned");
  });

  it("requires the network for GDPR enrichment while GraphQL stays offline-ready", async () => {
    const offlineGdpr = await processAnilistAnimeListJson(gdprEnvelope(), {
      online: false,
      denylist: localAnilistDenylist(),
    });
    expect(offlineGdpr.ok).toBe(false);
    if (offlineGdpr.ok) {
      return;
    }
    expect(offlineGdpr.error).toContain("internet");

    const offlineGraphql = await processAnilistAnimeListJson(
      graphqlEnvelope({ name: "vault_fan" }, [
        { status: "CURRENT", score: 9, progress: 12, media },
      ]),
      { online: false, denylist: localAnilistDenylist() },
    );
    expect(offlineGraphql.ok).toBe(true);
  });

  it("merges remote denylist entries when online and keeps local offline (S2)", async () => {
    const merged = mergeAnilistDenylists(localAnilistDenylist(), {
      usernames: ["RemoteBanned"],
      userIds: [12345],
    });
    expect(merged.usernames).toContain("remotebanned");
    expect(merged.userIds).toContain(12345);

    const offline = await loadMergedAnilistDenylist({ online: false });
    expect(offline.usernames).toEqual([...ANILIST_BANNED_USERNAMES]);

    const fetchImpl = vi.fn(async () =>
      new Response(JSON.stringify({ usernames: ["RemoteBanned"], userIds: [99] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );
    const online = await loadMergedAnilistDenylist({ online: true, fetchImpl });
    expect(online.usernames).toContain("remotebanned");
    expect(online.userIds).toContain(99);
    expect(online.usernames).toContain(ANILIST_BANNED_USERNAMES[0]!.toLowerCase());
  });

  it("upserts matching anime and preserves addedAt while leaving TV alone", () => {
    const localAnime = mapAnilistListEntry(
      { status: "PLANNING", score: 0, progress: 0, media },
      "POINT_10",
    )!;
    const localTv: WatchEntry = {
      item: {
        id: "tvmaze:1",
        source: "tvmaze",
        sourceId: "1",
        mediaType: "tv",
        title: "Local Show",
        coverUrl: null,
        season: null,
        episodeCount: 10,
        studio: null,
        director: null,
        rating: { source: "TVMaze", value: 7 },
        isAiring: false,
        year: 2020,
        runtimeMinutes: null,
        statusLabel: "Ended",
        format: null,
      },
      shelf: "watching",
      addedAt: "2020-01-01T00:00:00.000Z",
      updatedAt: "2020-01-01T00:00:00.000Z",
      episodesWatched: 2,
      userRating: 7,
    };
    const current: WatchEntry[] = [
      { ...localAnime, addedAt: "2019-06-01T00:00:00.000Z", updatedAt: "2019-06-01T00:00:00.000Z" },
      localTv,
    ];

    const imported: WatchEntry[] = [
      mapAnilistListEntry({ status: "COMPLETED", score: 9, progress: 220, media }, "POINT_10")!,
      mapAnilistListEntry(
        { status: "CURRENT", score: 8, progress: 3, media: secondMedia },
        "POINT_10",
      )!,
    ];

    const merged = upsertImportedEntries(current, imported);
    expect(merged.added).toBe(1);
    expect(merged.updated).toBe(1);

    const naruto = merged.entries.find((entry) => entry.item.title === "Naruto");
    expect(naruto?.shelf).toBe("completed");
    expect(naruto?.addedAt).toBe("2019-06-01T00:00:00.000Z");

    const tv = merged.entries.find((entry) => entry.item.id === "tvmaze:1");
    expect(tv).toEqual(localTv);
  });

  it("skips manga rows when collecting GDPR anime", () => {
    const rows = collectGdprAnimeRows([
      { series_type: 0, series_id: 1, status: 0, score: 10, progress: 1 },
      { series_type: 1, series_id: 2, status: 2, score: 10, progress: 1 },
    ]);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.mediaId).toBe(1);
  });
});
