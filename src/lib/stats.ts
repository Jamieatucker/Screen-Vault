import { MEDIA_LABELS, SHELF_LABELS } from "@/lib/constants";
import { MEDIA_TYPES, WATCH_SHELVES, type MediaType, type ScreenVaultState, type WatchShelf } from "@/types/media";

export interface CountDatum {
  key: string;
  label: string;
  value: number;
}

export interface WatchStats {
  total: number;
  watching: number;
  completed: number;
  byMediaType: Record<MediaType, number>;
  byShelf: Record<WatchShelf, number>;
  watchedByMediaType: Record<MediaType, number>;
  ratedCount: number;
  averageUserRating: number | null;
}

function emptyMediaCounts(): Record<MediaType, number> {
  return { anime: 0, tv: 0, movie: 0 };
}

function emptyShelfCounts(): Record<WatchShelf, number> {
  return {
    watching: 0,
    completed: 0,
    on_hold: 0,
    dropped: 0,
    plan_to_watch: 0,
  };
}

export function summarizeWatchStats(state: ScreenVaultState): WatchStats {
  const byMediaType = emptyMediaCounts();
  const byShelf = emptyShelfCounts();
  const watchedByMediaType = emptyMediaCounts();
  let ratedCount = 0;
  let ratingSum = 0;

  for (const entry of state.entries) {
    const mediaType = entry.item.mediaType;
    byMediaType[mediaType] += 1;
    byShelf[entry.shelf] += 1;

    if (entry.shelf === "watching" || entry.shelf === "completed") {
      watchedByMediaType[mediaType] += 1;
    }

    if (typeof entry.userRating === "number" && Number.isFinite(entry.userRating)) {
      ratedCount += 1;
      ratingSum += entry.userRating;
    }
  }

  return {
    total: state.entries.length,
    watching: byShelf.watching,
    completed: byShelf.completed,
    byMediaType,
    byShelf,
    watchedByMediaType,
    ratedCount,
    averageUserRating: ratedCount > 0 ? Math.round((ratingSum / ratedCount) * 100) / 100 : null,
  };
}

export function mediaTypeBarData(stats: WatchStats): CountDatum[] {
  return MEDIA_TYPES.map((mediaType) => ({
    key: mediaType,
    label: MEDIA_LABELS[mediaType],
    value: stats.byMediaType[mediaType],
  }));
}

export function watchedBarData(stats: WatchStats): CountDatum[] {
  return MEDIA_TYPES.map((mediaType) => ({
    key: mediaType,
    label: MEDIA_LABELS[mediaType],
    value: stats.watchedByMediaType[mediaType],
  }));
}

export function shelfPieData(stats: WatchStats): CountDatum[] {
  return WATCH_SHELVES.map((shelf) => ({
    key: shelf,
    label: SHELF_LABELS[shelf],
    value: stats.byShelf[shelf],
  })).filter((datum) => datum.value > 0);
}
