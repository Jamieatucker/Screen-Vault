import type { MediaType, WatchShelf } from "@/types/media";

export const APP_NAME = "Screen Vault";
export const STORAGE_KEY = "screenvault.v1";
export const LEGACY_STORAGE_KEY = "watchscroll.v1";
export const SEARCH_DEBOUNCE_MS = 350;
export const SEARCH_LIMIT = 10;
export const REQUEST_TIMEOUT_MS = 12000;

export const SHELF_LABELS: Record<WatchShelf, string> = {
  watching: "Watching",
  completed: "Completed",
  on_hold: "On Hold",
  dropped: "Dropped",
  plan_to_watch: "Plan to Watch",
};

export const MEDIA_LABELS: Record<MediaType, string> = {
  anime: "Anime",
  tv: "TV Shows",
  movie: "Movies",
};

export const MEDIA_HASHES: Record<MediaType, string> = {
  anime: "#anime",
  tv: "#tv",
  movie: "#movie",
};

export const DEFAULT_SHELF: WatchShelf = "plan_to_watch";
