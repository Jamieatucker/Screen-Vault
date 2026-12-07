import { SEARCH_LIMIT } from "@/lib/constants";
import { searchAnilist } from "@/lib/apis/anilist";
import { fetchJson, firstOk, isRecord } from "@/lib/http";
import { mapJikanAnime, pickAnimeDirector } from "@/lib/mappers";
import type { MediaItem, Result } from "@/types/media";

const JIKAN_BASE = "https://api.jikan.moe/v4";
const TENRAI_BASE = "https://api.tenrai.org/v1";

async function searchJikanHost(
  base: string,
  query: string,
  timeoutMs: number,
  retries: number,
): Promise<Result<MediaItem[]>> {
  const url = `${base}/anime?q=${encodeURIComponent(query)}&limit=${SEARCH_LIMIT}&sfw=true`;
  const response = await fetchJson(url, { timeoutMs, retries });
  if (!response.ok) {
    return response;
  }
  if (!isRecord(response.data) || !Array.isArray(response.data.data)) {
    return { ok: false, error: "Unexpected anime catalog response" };
  }

  const items = response.data.data
    .map((entry) => mapJikanAnime(entry))
    .filter((item): item is MediaItem => item !== null);

  return { ok: true, data: items };
}

export async function searchAnime(query: string): Promise<Result<MediaItem[]>> {
  const primary = await firstOk([
    searchJikanHost(JIKAN_BASE, query, 3500, 0),
    searchJikanHost(TENRAI_BASE, query, 12000, 1),
  ]);
  if (primary.ok) {
    return primary;
  }

  const fallback = await searchAnilist(query);
  if (fallback.ok) {
    return fallback;
  }

  return {
    ok: false,
    error: `${primary.error}. AniList: ${fallback.error}`,
  };
}

async function fetchAnimeDetail(sourceId: string): Promise<MediaItem | null> {
  const hosts = [
    { base: TENRAI_BASE, timeoutMs: 12000, retries: 1 },
    { base: JIKAN_BASE, timeoutMs: 3500, retries: 0 },
  ];

  for (const host of hosts) {
    const response = await fetchJson(`${host.base}/anime/${encodeURIComponent(sourceId)}`, {
      timeoutMs: host.timeoutMs,
      retries: host.retries,
    });
    if (!response.ok || !isRecord(response.data)) {
      continue;
    }
    const mapped = mapJikanAnime(response.data.data);
    if (mapped) {
      return mapped;
    }
  }

  return null;
}

async function fetchAnimeDirector(sourceId: string): Promise<string | null> {
  const hosts = [TENRAI_BASE, JIKAN_BASE];
  for (const host of hosts) {
    const response = await fetchJson(`${host}/anime/${encodeURIComponent(sourceId)}/staff`, {
      timeoutMs: host === JIKAN_BASE ? 3500 : 12000,
      retries: host === JIKAN_BASE ? 0 : 1,
    });
    if (!response.ok || !isRecord(response.data)) {
      continue;
    }
    const director = pickAnimeDirector(response.data.data);
    if (director) {
      return director;
    }
  }
  return null;
}

export async function enrichAnime(item: MediaItem): Promise<MediaItem> {
  if (item.mediaType !== "anime") {
    return item;
  }

  const malId = item.source === "jikan" ? item.sourceId : null;
  if (!malId) {
    return item;
  }

  const [detail, director] = await Promise.all([
    fetchAnimeDetail(malId),
    fetchAnimeDirector(malId),
  ]);

  return {
    ...(detail ?? item),
    id: item.id,
    source: item.source,
    sourceId: item.sourceId,
    coverUrl: detail?.coverUrl ?? item.coverUrl,
    director: director ?? detail?.director ?? item.director,
    studio: detail?.studio ?? item.studio,
    format: detail?.format ?? item.format,
    season: detail?.season ?? item.season,
    rating: detail?.rating.value !== null && detail?.rating.value !== undefined ? detail.rating : item.rating,
  };
}
