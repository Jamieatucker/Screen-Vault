import {
  collectAnilistEntries,
  isAnilistScoreFormat,
  type AnilistScoreFormat,
} from "@/lib/anilist-import";
import {
  collectGdprAnimeRows,
  gdprScoreFormat,
  watchEntryFromGdprRow,
  type GdprListRow,
} from "@/lib/anilist-gdpr";
import {
  isAnilistAccountBannedAgainst,
  loadMergedAnilistDenylist,
  localAnilistDenylist,
  type AnilistDenylist,
} from "@/lib/anilist-denylist";
import { fetchAnilistAnimeByIds } from "@/lib/apis/anilist-media-batch";
import { isRecord } from "@/lib/http";
import { isBrowserOffline } from "@/lib/offline";
import type { Result, WatchEntry } from "@/types/media";

/** Reject oversized GDPR / GraphQL dumps before JSON.parse (S1). */
export const ANILIST_JSON_MAX_BYTES = 5 * 1024 * 1024;

export { ANILIST_BANNED_USER_IDS, ANILIST_BANNED_USERNAMES } from "@/lib/anilist-denylist";

export interface AnilistJsonUser {
  id: number | null;
  name: string | null;
}

export type AnilistJsonFormat = "graphql" | "gdpr";

export interface AnilistJsonImportResult {
  user: AnilistJsonUser;
  scoreFormat: AnilistScoreFormat;
  format: AnilistJsonFormat;
  entries: WatchEntry[];
  gdprRows: GdprListRow[];
  needsMediaEnrichment: boolean;
}

export function assertAnilistJsonByteLength(byteLength: number): Result<true> {
  if (!Number.isFinite(byteLength) || byteLength < 0) {
    return { ok: false, error: "That AniList JSON could not be read." };
  }
  if (byteLength > ANILIST_JSON_MAX_BYTES) {
    return {
      ok: false,
      error: `That AniList JSON is larger than ${Math.floor(ANILIST_JSON_MAX_BYTES / (1024 * 1024))} MB.`,
    };
  }
  return { ok: true, data: true };
}

export function isAnilistAccountBanned(
  user: AnilistJsonUser,
  denylist: AnilistDenylist = localAnilistDenylist(),
): boolean {
  return isAnilistAccountBannedAgainst(user, denylist);
}

function readGraphqlUser(raw: unknown): AnilistJsonUser | null {
  if (!isRecord(raw)) {
    return null;
  }
  const id = typeof raw.id === "number" && Number.isFinite(raw.id) ? raw.id : null;
  const name = typeof raw.name === "string" && raw.name.trim().length > 0 ? raw.name.trim() : null;
  if (id === null && name === null) {
    return null;
  }
  return { id, name };
}

function readGdprUser(raw: unknown): AnilistJsonUser | null {
  if (!isRecord(raw)) {
    return null;
  }
  const id = typeof raw.id === "number" && Number.isFinite(raw.id) ? raw.id : null;
  const display =
    typeof raw.display_name === "string" && raw.display_name.trim().length > 0
      ? raw.display_name.trim()
      : null;
  const userName =
    typeof raw.user_name === "string" && raw.user_name.trim().length > 0
      ? raw.user_name.trim()
      : null;
  const name = display ?? userName;
  if (id === null && name === null) {
    return null;
  }
  return { id, name };
}

function readScoreFormat(userRaw: unknown): AnilistScoreFormat {
  if (!isRecord(userRaw)) {
    return "POINT_10";
  }
  const options = isRecord(userRaw.mediaListOptions) ? userRaw.mediaListOptions : null;
  return isAnilistScoreFormat(options?.scoreFormat) ? options.scoreFormat : "POINT_10";
}

function unwrapGraphqlPayload(
  parsed: unknown,
): { userRaw: unknown; collection: unknown } | null {
  if (!isRecord(parsed)) {
    return null;
  }

  const root = isRecord(parsed.data) ? parsed.data : parsed;
  if (!isRecord(root)) {
    return null;
  }

  const collection = root.MediaListCollection ?? null;
  if (collection === null) {
    return null;
  }

  const userRaw = root.User ?? root.user ?? (isRecord(collection) ? collection.user : null);
  return { userRaw, collection };
}

function isGdprPayload(parsed: unknown): parsed is Record<string, unknown> {
  return isRecord(parsed) && isRecord(parsed.user) && Array.isArray(parsed.lists);
}

export function parseAnilistAnimeListJson(
  raw: string,
  options?: { denylist?: AnilistDenylist },
): Result<AnilistJsonImportResult> {
  const denylist = options?.denylist ?? localAnilistDenylist();
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw) as unknown;
  } catch {
    return { ok: false, error: "That file is not valid JSON." };
  }

  if (isGdprPayload(parsed)) {
    const user = readGdprUser(parsed.user);
    if (!user) {
      return {
        ok: false,
        error: "That AniList JSON is missing a User name or id.",
      };
    }
    if (isAnilistAccountBanned(user, denylist)) {
      return {
        ok: false,
        error: "That AniList account is banned and cannot be imported.",
      };
    }

    const scoreFormat = gdprScoreFormat(
      isRecord(parsed.user) ? parsed.user.score_type : null,
    );
    const gdprRows = collectGdprAnimeRows(parsed.lists);
    if (gdprRows.length === 0) {
      return {
        ok: false,
        error: "No anime entries were found in that AniList JSON.",
      };
    }

    return {
      ok: true,
      data: {
        user,
        scoreFormat,
        format: "gdpr",
        entries: [],
        gdprRows,
        needsMediaEnrichment: true,
      },
    };
  }

  const unwrapped = unwrapGraphqlPayload(parsed);
  if (!unwrapped) {
    return {
      ok: false,
      error:
        "That file is not an AniList anime list export (expected a GDPR download or MediaListCollection JSON).",
    };
  }

  const user = readGraphqlUser(unwrapped.userRaw);
  if (!user) {
    return {
      ok: false,
      error: "That AniList JSON is missing a User name or id.",
    };
  }

  if (isAnilistAccountBanned(user, denylist)) {
    return {
      ok: false,
      error: "That AniList account is banned and cannot be imported.",
    };
  }

  const scoreFormat = readScoreFormat(unwrapped.userRaw);
  const entries = collectAnilistEntries(unwrapped.collection, scoreFormat);

  if (entries.length === 0) {
    return {
      ok: false,
      error: "No anime entries were found in that AniList JSON.",
    };
  }

  return {
    ok: true,
    data: {
      user,
      scoreFormat,
      format: "graphql",
      entries,
      gdprRows: [],
      needsMediaEnrichment: false,
    },
  };
}

export async function enrichGdprAnilistImport(
  parsed: AnilistJsonImportResult,
): Promise<Result<WatchEntry[]>> {
  if (!parsed.needsMediaEnrichment) {
    return { ok: true, data: parsed.entries };
  }

  const mediaResult = await fetchAnilistAnimeByIds(parsed.gdprRows.map((row) => row.mediaId));
  if (!mediaResult.ok) {
    return mediaResult;
  }

  const entries: WatchEntry[] = [];
  for (const row of parsed.gdprRows) {
    const item = mediaResult.data.get(row.mediaId);
    if (!item) {
      continue;
    }
    entries.push(watchEntryFromGdprRow(row, item, parsed.scoreFormat));
  }

  if (entries.length === 0) {
    return {
      ok: false,
      error: "AniList returned no anime metadata for that GDPR export.",
    };
  }

  return { ok: true, data: entries };
}

export async function processAnilistAnimeListJson(
  raw: string,
  options?: {
    byteLength?: number;
    online?: boolean;
    denylist?: AnilistDenylist;
  },
): Promise<Result<{ user: AnilistJsonUser; entries: WatchEntry[]; format: AnilistJsonFormat }>> {
  if (typeof options?.byteLength === "number") {
    const sizeCheck = assertAnilistJsonByteLength(options.byteLength);
    if (!sizeCheck.ok) {
      return sizeCheck;
    }
  }

  const online = options?.online ?? !isBrowserOffline();
  const denylist =
    options?.denylist ??
    (await loadMergedAnilistDenylist({ online }));

  const parsed = parseAnilistAnimeListJson(raw, { denylist });
  if (!parsed.ok) {
    return parsed;
  }

  if (parsed.data.needsMediaEnrichment) {
    if (!online) {
      return {
        ok: false,
        error:
          "AniList GDPR exports need the internet once to load titles and covers. Try again while online.",
      };
    }
    const enriched = await enrichGdprAnilistImport(parsed.data);
    if (!enriched.ok) {
      return enriched;
    }
    return {
      ok: true,
      data: {
        user: parsed.data.user,
        entries: enriched.data,
        format: parsed.data.format,
      },
    };
  }

  return {
    ok: true,
    data: {
      user: parsed.data.user,
      entries: parsed.data.entries,
      format: parsed.data.format,
    },
  };
}
