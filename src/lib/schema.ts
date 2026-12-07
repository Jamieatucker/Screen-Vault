import { clampUserRating } from "@/lib/ratings";
import {
  CATALOG_SOURCES,
  MEDIA_TYPES,
  RATING_SOURCES,
  WATCH_SHELVES,
  type CatalogSource,
  type MediaItem,
  type MediaRating,
  type MediaType,
  type RatingSource,
  type WatchEntry,
  type ScreenVaultState,
  type WatchShelf,
} from "@/types/media";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isNullableString(value: unknown): value is string | null {
  return value === null || typeof value === "string";
}

function isNullableNumber(value: unknown): value is number | null {
  return value === null || (typeof value === "number" && Number.isFinite(value));
}

function isNullableBoolean(value: unknown): value is boolean | null {
  return value === null || typeof value === "boolean";
}

function isCatalogSource(value: unknown): value is CatalogSource {
  return typeof value === "string" && (CATALOG_SOURCES as readonly string[]).includes(value);
}

function isMediaTypeValue(value: unknown): value is MediaType {
  return typeof value === "string" && (MEDIA_TYPES as readonly string[]).includes(value);
}

function isRatingSource(value: unknown): value is RatingSource {
  return typeof value === "string" && (RATING_SOURCES as readonly string[]).includes(value);
}

function isWatchShelfValue(value: unknown): value is WatchShelf {
  return typeof value === "string" && (WATCH_SHELVES as readonly string[]).includes(value);
}

export function isMediaRating(value: unknown): value is MediaRating {
  if (!isRecord(value)) {
    return false;
  }
  return isRatingSource(value.source) && isNullableNumber(value.value);
}

export function isMediaItem(value: unknown): value is MediaItem {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    value.id.length > 0 &&
    isCatalogSource(value.source) &&
    typeof value.sourceId === "string" &&
    isMediaTypeValue(value.mediaType) &&
    typeof value.title === "string" &&
    isNullableString(value.coverUrl) &&
    isNullableString(value.season) &&
    isNullableNumber(value.episodeCount) &&
    isNullableString(value.studio) &&
    isNullableString(value.director) &&
    isMediaRating(value.rating) &&
    isNullableBoolean(value.isAiring) &&
    isNullableNumber(value.year) &&
    isNullableNumber(value.runtimeMinutes) &&
    typeof value.statusLabel === "string" &&
    (value.format === undefined || isNullableString(value.format))
  );
}

export function isWatchEntry(value: unknown): value is WatchEntry {
  if (!isRecord(value)) {
    return false;
  }
  const progressOk =
    value.episodesWatched === undefined ||
    (typeof value.episodesWatched === "number" && Number.isFinite(value.episodesWatched));
  const ratingOk =
    value.userRating === undefined ||
    value.userRating === null ||
    (typeof value.userRating === "number" && Number.isFinite(value.userRating));
  return (
    isMediaItem(value.item) &&
    isWatchShelfValue(value.shelf) &&
    typeof value.addedAt === "string" &&
    typeof value.updatedAt === "string" &&
    progressOk &&
    ratingOk
  );
}

export function normalizeMediaItem(item: MediaItem): MediaItem {
  return {
    ...item,
    format: typeof item.format === "string" ? item.format : null,
  };
}

export function normalizeWatchEntry(entry: WatchEntry): WatchEntry {
  return {
    ...entry,
    item: normalizeMediaItem(entry.item),
    episodesWatched:
      typeof entry.episodesWatched === "number" && Number.isFinite(entry.episodesWatched)
        ? Math.max(0, Math.floor(entry.episodesWatched))
        : 0,
    userRating: clampUserRating(entry.userRating),
  };
}

export function emptyState(): ScreenVaultState {
  return { version: 1, entries: [] };
}

export function parseScreenVaultState(value: unknown): ScreenVaultState {
  if (!isRecord(value) || value.version !== 1 || !Array.isArray(value.entries)) {
    return emptyState();
  }

  const entries = value.entries.filter(isWatchEntry).map(normalizeWatchEntry);
  return { version: 1, entries };
}

export function createMediaId(source: CatalogSource, sourceId: string): string {
  return `${source}:${sourceId}`;
}

export function normalizeText(value: string | null | undefined): string | null {
  if (typeof value !== "string") {
    return null;
  }
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export function toFiniteNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim().length > 0) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}
