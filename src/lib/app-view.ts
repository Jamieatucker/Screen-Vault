import { isMediaType, type MediaType } from "@/types/media";

export const APP_VIEWS = ["anime", "tv", "movie", "settings"] as const;
export type AppView = (typeof APP_VIEWS)[number];

export const DEFAULT_APP_VIEW: AppView = "anime";

export const APP_VIEW_TITLES: Record<AppView, string> = {
  anime: "Anime",
  tv: "TV",
  movie: "Movies",
  settings: "Settings",
};

/**
 * Maps a location hash onto one of the four bottom-tab views.
 * `#stats` opens Settings because watch stats now live in that panel.
 * Unknown or empty hashes land on Anime so the tab bar always has a selection.
 */
export function viewFromHash(hash: string): AppView {
  const value = hash.replace(/^#/, "").trim().toLowerCase();
  if (value === "settings" || value === "stats") {
    return "settings";
  }
  return isMediaType(value) ? value : DEFAULT_APP_VIEW;
}

export function isAppView(value: string): value is AppView {
  return (APP_VIEWS as readonly string[]).includes(value);
}

export function isMediaView(view: AppView): view is MediaType {
  return view !== "settings";
}
