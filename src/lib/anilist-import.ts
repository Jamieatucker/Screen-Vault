import { mapAnilistAnime } from "@/lib/mappers";
import { clampEpisodeProgress } from "@/lib/progress";
import { clampUserRating } from "@/lib/ratings";
import { isRecord } from "@/lib/http";
import type { MediaItem, WatchEntry, WatchShelf } from "@/types/media";

export const ANILIST_SCORE_FORMATS = [
  "POINT_100",
  "POINT_10_DECIMAL",
  "POINT_10",
  "POINT_5",
  "POINT_3",
] as const;

export type AnilistScoreFormat = (typeof ANILIST_SCORE_FORMATS)[number];

const STATUS_TO_SHELF: Record<string, WatchShelf> = {
  CURRENT: "watching",
  REPEATING: "watching",
  COMPLETED: "completed",
  PAUSED: "on_hold",
  DROPPED: "dropped",
  PLANNING: "plan_to_watch",
};

export function isAnilistScoreFormat(value: unknown): value is AnilistScoreFormat {
  return typeof value === "string" && (ANILIST_SCORE_FORMATS as readonly string[]).includes(value);
}

export function anilistStatusToShelf(status: unknown): WatchShelf {
  if (typeof status !== "string") {
    return "plan_to_watch";
  }
  return STATUS_TO_SHELF[status] ?? "plan_to_watch";
}

export function anilistScoreToTen(score: unknown, format: AnilistScoreFormat): number | null {
  if (typeof score !== "number" || !Number.isFinite(score) || score <= 0) {
    return null;
  }

  let tenPoint = score;
  if (format === "POINT_100") {
    tenPoint = score / 10;
  } else if (format === "POINT_5") {
    tenPoint = score * 2;
  } else if (format === "POINT_3") {
    tenPoint = score === 1 ? 3.5 : score === 2 ? 6.5 : 10;
  }

  return clampUserRating(tenPoint);
}

export function mapAnilistListEntry(
  raw: unknown,
  scoreFormat: AnilistScoreFormat,
): WatchEntry | null {
  if (!isRecord(raw) || !isRecord(raw.media)) {
    return null;
  }

  const item = mapAnilistAnime(raw.media);
  if (!item) {
    return null;
  }

  const progress =
    typeof raw.progress === "number" && Number.isFinite(raw.progress)
      ? clampEpisodeProgress(raw.progress, item.episodeCount)
      : 0;
  const timestamp = new Date().toISOString();

  return {
    item,
    shelf: anilistStatusToShelf(raw.status),
    addedAt: timestamp,
    updatedAt: timestamp,
    episodesWatched: progress,
    userRating: anilistScoreToTen(raw.score, scoreFormat),
  };
}

export function collectAnilistEntries(
  collection: unknown,
  scoreFormat: AnilistScoreFormat,
): WatchEntry[] {
  if (!isRecord(collection) || !Array.isArray(collection.lists)) {
    return [];
  }

  const seen = new Set<string>();
  const entries: WatchEntry[] = [];

  for (const list of collection.lists) {
    if (!isRecord(list) || !Array.isArray(list.entries)) {
      continue;
    }
    for (const rawEntry of list.entries) {
      const mapped = mapAnilistListEntry(rawEntry, scoreFormat);
      if (!mapped || seen.has(mapped.item.id)) {
        continue;
      }
      seen.add(mapped.item.id);
      entries.push(mapped);
    }
  }

  return entries;
}

export function mergeImportedEntries(
  current: WatchEntry[],
  imported: WatchEntry[],
): { entries: WatchEntry[]; added: number; skipped: number } {
  const existingIds = new Set(current.map((entry) => entry.item.id));
  const next = [...current];
  let added = 0;
  let skipped = 0;

  for (const entry of imported) {
    if (existingIds.has(entry.item.id)) {
      skipped += 1;
      continue;
    }
    existingIds.add(entry.item.id);
    next.unshift(entry);
    added += 1;
  }

  return { entries: next, added, skipped };
}

export function upsertImportedEntries(
  current: WatchEntry[],
  imported: WatchEntry[],
): { entries: WatchEntry[]; added: number; updated: number } {
  const currentById = new Map(current.map((entry) => [entry.item.id, entry]));
  const replacements = new Map<string, WatchEntry>();
  const additions: WatchEntry[] = [];
  const seenImported = new Set<string>();
  let added = 0;
  let updated = 0;
  const timestamp = new Date().toISOString();

  for (const entry of imported) {
    if (entry.item.mediaType !== "anime" || seenImported.has(entry.item.id)) {
      continue;
    }
    seenImported.add(entry.item.id);

    const existing = currentById.get(entry.item.id);
    if (!existing) {
      additions.push(entry);
      added += 1;
      continue;
    }

    replacements.set(entry.item.id, {
      item: entry.item,
      shelf: entry.shelf,
      addedAt: existing.addedAt,
      updatedAt: timestamp,
      episodesWatched: entry.episodesWatched,
      userRating: entry.userRating,
    });
    updated += 1;
  }

  const next = current.map((entry) => replacements.get(entry.item.id) ?? entry);
  return { entries: [...additions, ...next], added, updated };
}

export function importedItemIds(entries: WatchEntry[]): string[] {
  return entries.map((entry) => entry.item.id);
}

export function isImportedAnime(item: MediaItem): boolean {
  return item.mediaType === "anime";
}
