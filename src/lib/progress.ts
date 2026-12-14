import type { WatchShelf } from "@/types/media";

export function clampEpisodeProgress(watched: number, episodeCount: number | null): number {
  if (!Number.isFinite(watched) || watched < 0) {
    return 0;
  }
  const floored = Math.floor(watched);
  if (episodeCount === null || episodeCount <= 0) {
    return floored;
  }
  return Math.min(floored, episodeCount);
}

export function nextProgress(
  current: number,
  delta: number,
  episodeCount: number | null,
): number {
  return clampEpisodeProgress(current + delta, episodeCount);
}

export function isSeriesComplete(watched: number, episodeCount: number | null): boolean {
  return episodeCount !== null && episodeCount > 0 && watched >= episodeCount;
}

/**
 * Completed means every known episode is watched. When the catalog has no episode
 * total, keep the caller's current progress (often 0 for a fresh add).
 */
export function progressForShelf(
  shelf: WatchShelf,
  episodeCount: number | null,
  currentWatched = 0,
): number {
  if (shelf === "completed" && episodeCount !== null && episodeCount > 0) {
    return clampEpisodeProgress(episodeCount, episodeCount);
  }
  return clampEpisodeProgress(currentWatched, episodeCount);
}
