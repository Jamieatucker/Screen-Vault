import { enrichMovieFromWikipedia, enrichMovieRatingFromWikidata } from "@/lib/apis/movie-enrich";
import { fetchJson, isRecord } from "@/lib/http";
import { mapFmDbDetail, mapFmDbSearchHit, mapFreeApiMovie } from "@/lib/mappers";
import type { MediaItem, Result } from "@/types/media";

const FMDB_HOSTS = [
  "https://imdb.iamidiotareyoutoo.com",
  "https://search.imdbot.workers.dev",
] as const;

async function fetchFmDb(pathAndQuery: string): Promise<Result<unknown>> {
  let lastError = "Free Movie DB request failed";

  for (const host of FMDB_HOSTS) {
    const url = host.includes("workers.dev")
      ? `${host}/${pathAndQuery.replace("/search", "")}`
      : `${host}${pathAndQuery}`;
    const response = await fetchJson(url, { retries: 0, timeoutMs: 8000 });
    if (!response.ok) {
      lastError = response.error;
      continue;
    }
    if (isRecord(response.data) && response.data.ok === false) {
      lastError =
        typeof response.data.error_message === "string"
          ? response.data.error_message
          : typeof response.data.description === "string"
            ? response.data.description
            : "Free Movie DB is unavailable";
      continue;
    }
    return response;
  }

  return { ok: false, error: lastError };
}

async function searchFreeApi(query: string): Promise<Result<MediaItem[]>> {
  const response = await fetchJson(
    `https://freeapi.pro/api/msearch?q=${encodeURIComponent(query)}`,
    { retries: 1, timeoutMs: 12000 },
  );
  if (!response.ok) {
    return response;
  }
  if (!isRecord(response.data) || !Array.isArray(response.data.results)) {
    return { ok: false, error: "Unexpected FreeAPI movie response" };
  }

  const items = response.data.results
    .map((entry) => mapFreeApiMovie(entry))
    .filter((item): item is MediaItem => item !== null)
    .slice(0, 10);

  return { ok: true, data: items };
}

export async function searchMovies(query: string): Promise<Result<MediaItem[]>> {
  const fmdb = await fetchFmDb(`/search?q=${encodeURIComponent(query)}`);
  if (fmdb.ok && isRecord(fmdb.data) && Array.isArray(fmdb.data.description)) {
    const items = fmdb.data.description
      .map((entry) => mapFmDbSearchHit(entry))
      .filter((item): item is MediaItem => item !== null)
      .slice(0, 10);
    if (items.length > 0) {
      return { ok: true, data: items };
    }
  }

  const fallback = await searchFreeApi(query);
  if (fallback.ok) {
    return fallback;
  }

  return {
    ok: false,
    error: fmdb.ok ? fallback.error : `Free Movie DB: ${fmdb.error}. Fallback: ${fallback.error}`,
  };
}

export async function enrichMovie(item: MediaItem): Promise<MediaItem> {
  if (item.source !== "fmdb") {
    return item;
  }

  let next = item;
  const response = await fetchFmDb(`/search?tt=${encodeURIComponent(item.sourceId)}`);
  if (response.ok) {
    next = mapFmDbDetail(response.data, item);
  }

  if (!next.director || !next.studio || next.runtimeMinutes === null) {
    next = await enrichMovieFromWikipedia(next);
  }
  if (next.rating.value === null) {
    next = await enrichMovieRatingFromWikidata(next);
  }

  return next;
}
