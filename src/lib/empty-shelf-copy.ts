import { MEDIA_LABELS, SHELF_LABELS } from "@/lib/constants";
import type { MediaType, WatchShelf } from "@/types/media";

/**
 * Empty-shelf heading: "No Anime On Hold", "No TV Shows Watching",
 * "No Movies Planned to Watch". Uses "Planned to Watch" only in this copy —
 * shelf nav keeps the product label "Plan to Watch".
 */
export function emptyShelfTitle(mediaType: MediaType, shelf: WatchShelf): string {
  const shelfLabel = shelf === "plan_to_watch" ? "Planned to Watch" : SHELF_LABELS[shelf];
  return `No ${MEDIA_LABELS[mediaType]} ${shelfLabel}`;
}
