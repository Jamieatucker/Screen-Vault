import { MEDIA_LABELS, SHELF_LABELS } from "@/lib/constants";
import type { MediaType, WatchShelf } from "@/types/media";

/**
 * Empty-shelf heading: "No Anime On Hold", "No TV Shows Watching", "No Movies Completed".
 * Avoids the awkward "on On Hold" preposition before shelf names that already start with On/Plan.
 */
export function emptyShelfTitle(mediaType: MediaType, shelf: WatchShelf): string {
  return `No ${MEDIA_LABELS[mediaType]} ${SHELF_LABELS[shelf]}`;
}
