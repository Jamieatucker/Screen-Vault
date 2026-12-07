export const MEDIA_TYPES = ["anime", "tv", "movie"] as const;
export type MediaType = (typeof MEDIA_TYPES)[number];

export const WATCH_SHELVES = [
  "watching",
  "completed",
  "on_hold",
  "dropped",
  "plan_to_watch",
] as const;
export type WatchShelf = (typeof WATCH_SHELVES)[number];

export const RATING_SOURCES = ["MAL", "TVMaze", "IMDb", "AniList"] as const;
export type RatingSource = (typeof RATING_SOURCES)[number];

export const CATALOG_SOURCES = ["jikan", "tvmaze", "fmdb", "anilist"] as const;
export type CatalogSource = (typeof CATALOG_SOURCES)[number];

export interface MediaRating {
  source: RatingSource;
  value: number | null;
}

export interface MediaItem {
  id: string;
  source: CatalogSource;
  sourceId: string;
  mediaType: MediaType;
  title: string;
  coverUrl: string | null;
  season: string | null;
  episodeCount: number | null;
  studio: string | null;
  director: string | null;
  rating: MediaRating;
  isAiring: boolean | null;
  year: number | null;
  runtimeMinutes: number | null;
  statusLabel: string;
  format: string | null;
}

export interface WatchEntry {
  item: MediaItem;
  shelf: WatchShelf;
  addedAt: string;
  updatedAt: string;
  episodesWatched: number;
  userRating: number | null;
}

export interface ScreenVaultState {
  version: 1;
  entries: WatchEntry[];
}

export type Result<T> =
  | { ok: true; data: T }
  | { ok: false; error: string };

export function isMediaType(value: string): value is MediaType {
  return (MEDIA_TYPES as readonly string[]).includes(value);
}

export function isWatchShelf(value: string): value is WatchShelf {
  return (WATCH_SHELVES as readonly string[]).includes(value);
}
