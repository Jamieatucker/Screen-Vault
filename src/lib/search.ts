import { enrichAnime, searchAnime } from "@/lib/apis/jikan";
import { enrichMovie, searchMovies } from "@/lib/apis/fmdb";
import { enrichTvShow, searchTvShows } from "@/lib/apis/tvmaze";
import type { MediaItem, MediaType, Result } from "@/types/media";

export async function searchCatalog(mediaType: MediaType, query: string): Promise<Result<MediaItem[]>> {
  const trimmed = query.trim();
  if (trimmed.length < 2) {
    return { ok: true, data: [] };
  }

  if (mediaType === "anime") {
    return searchAnime(trimmed);
  }
  if (mediaType === "tv") {
    return searchTvShows(trimmed);
  }
  return searchMovies(trimmed);
}

export async function enrichMediaItem(item: MediaItem): Promise<MediaItem> {
  if (item.mediaType === "tv") {
    return enrichTvShow(item);
  }
  if (item.mediaType === "movie") {
    return enrichMovie(item);
  }
  if (item.mediaType === "anime") {
    return enrichAnime(item);
  }
  return item;
}
