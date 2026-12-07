import { fetchJson, isRecord } from "@/lib/http";
import { mapTvMazeShow, pickDirector, unwrapTvMazeSearch } from "@/lib/mappers";
import type { MediaItem, Result } from "@/types/media";

const TVMAZE_BASE = "https://api.tvmaze.com";

export async function searchTvShows(query: string): Promise<Result<MediaItem[]>> {
  const url = `${TVMAZE_BASE}/search/shows?q=${encodeURIComponent(query)}`;
  const response = await fetchJson(url);
  if (!response.ok) {
    return response;
  }

  const shows = unwrapTvMazeSearch(response.data);
  const items = shows
    .map((show) => mapTvMazeShow(show))
    .filter((item): item is MediaItem => item !== null)
    .slice(0, 10);

  return { ok: true, data: items };
}

export async function enrichTvShow(item: MediaItem): Promise<MediaItem> {
  if (item.source !== "tvmaze") {
    return item;
  }

  const showId = item.sourceId;
  const [showResult, seasonsResult, crewResult, episodesResult] = await Promise.all([
    fetchJson(`${TVMAZE_BASE}/shows/${showId}`),
    fetchJson(`${TVMAZE_BASE}/shows/${showId}/seasons`),
    fetchJson(`${TVMAZE_BASE}/shows/${showId}/crew`),
    fetchJson(`${TVMAZE_BASE}/shows/${showId}/episodes`),
  ]);

  const show = showResult.ok ? showResult.data : null;
  const seasonCount = seasonsResult.ok && Array.isArray(seasonsResult.data) ? seasonsResult.data.length : null;
  const episodeCount =
    episodesResult.ok && Array.isArray(episodesResult.data) ? episodesResult.data.length : null;
  const director = crewResult.ok ? pickDirector(crewResult.data) : item.director;

  const mapped = mapTvMazeShow(show ?? { id: Number(showId), name: item.title }, {
    seasonCount,
    episodeCount,
    director,
  });

  if (!mapped) {
    return {
      ...item,
      season: seasonCount ? `${seasonCount} season${seasonCount === 1 ? "" : "s"}` : item.season,
      episodeCount: episodeCount ?? item.episodeCount,
      director: director ?? item.director,
    };
  }

  return {
    ...mapped,
    coverUrl: mapped.coverUrl ?? item.coverUrl,
    rating: mapped.rating.value === null ? item.rating : mapped.rating,
    studio: mapped.studio ?? item.studio,
  };
}

export function tvMazeShowId(raw: unknown): string | null {
  if (!isRecord(raw) || typeof raw.id !== "number") {
    return null;
  }
  return String(raw.id);
}
