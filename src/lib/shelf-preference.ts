import { WATCH_SHELVES, type MediaType, type WatchEntry, type WatchShelf } from "@/types/media";

/**
 * Prefer the first shelf (in product order) that already has titles for this media type.
 * Falls back to Watching when the media type has no saved titles yet.
 */
export function firstOccupiedShelf(
  entries: WatchEntry[],
  mediaType: MediaType,
  fallback: WatchShelf = "watching",
): WatchShelf {
  for (const shelf of WATCH_SHELVES) {
    if (entries.some((entry) => entry.item.mediaType === mediaType && entry.shelf === shelf)) {
      return shelf;
    }
  }
  return fallback;
}
