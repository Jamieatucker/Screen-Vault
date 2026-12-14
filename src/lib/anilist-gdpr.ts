import {
  anilistScoreToTen,
  anilistStatusToShelf,
  type AnilistScoreFormat,
} from "@/lib/anilist-import";
import { isRecord } from "@/lib/http";
import { clampEpisodeProgress } from "@/lib/progress";
import type { WatchEntry, WatchShelf } from "@/types/media";

/** AniList GDPR `lists[].status` index → MediaListStatus */
export const GDPR_STATUS_BY_CODE = [
  "CURRENT",
  "PLANNING",
  "COMPLETED",
  "DROPPED",
  "PAUSED",
  "REPEATING",
] as const;

/** AniList GDPR `series_type`: 0 anime, 1 manga */
export const GDPR_SERIES_ANIME = 0;

export interface GdprListRow {
  mediaId: number;
  status: string;
  score: number;
  progress: number;
}

export function gdprStatusCodeToName(status: unknown): string {
  if (typeof status === "number" && Number.isInteger(status) && status >= 0 && status < GDPR_STATUS_BY_CODE.length) {
    return GDPR_STATUS_BY_CODE[status]!;
  }
  if (typeof status === "string") {
    return status;
  }
  return "PLANNING";
}

export function gdprStatusToShelf(status: unknown): WatchShelf {
  return anilistStatusToShelf(gdprStatusCodeToName(status));
}

/**
 * GDPR downloads store list scores on the internal 0–100 scale even when the
 * account display format (`score_type`) differs.
 */
export function gdprScoreFormat(_scoreType: unknown): AnilistScoreFormat {
  return "POINT_100";
}

export function isGdprAnimeSeriesType(seriesType: unknown): boolean {
  return seriesType === GDPR_SERIES_ANIME || seriesType === "anime" || seriesType === "ANIME";
}

export function collectGdprAnimeRows(lists: unknown): GdprListRow[] {
  if (!Array.isArray(lists)) {
    return [];
  }

  const seen = new Set<number>();
  const rows: GdprListRow[] = [];

  for (const raw of lists) {
    if (!isRecord(raw) || !isGdprAnimeSeriesType(raw.series_type)) {
      continue;
    }
    const mediaId =
      typeof raw.series_id === "number" && Number.isFinite(raw.series_id)
        ? raw.series_id
        : null;
    if (mediaId === null || seen.has(mediaId)) {
      continue;
    }
    seen.add(mediaId);
    rows.push({
      mediaId,
      status: gdprStatusCodeToName(raw.status),
      score: typeof raw.score === "number" && Number.isFinite(raw.score) ? raw.score : 0,
      progress:
        typeof raw.progress === "number" && Number.isFinite(raw.progress) ? raw.progress : 0,
    });
  }

  return rows;
}

export function watchEntryFromGdprRow(
  row: GdprListRow,
  item: NonNullable<WatchEntry["item"]>,
  scoreFormat: AnilistScoreFormat,
): WatchEntry {
  const timestamp = new Date().toISOString();
  return {
    item,
    shelf: gdprStatusToShelf(row.status),
    addedAt: timestamp,
    updatedAt: timestamp,
    episodesWatched: clampEpisodeProgress(row.progress, item.episodeCount),
    userRating: anilistScoreToTen(row.score, scoreFormat),
  };
}
