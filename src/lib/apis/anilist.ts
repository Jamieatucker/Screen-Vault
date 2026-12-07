import { SEARCH_LIMIT } from "@/lib/constants";
import { fetchJson, isRecord } from "@/lib/http";
import { mapAnilistAnime } from "@/lib/mappers";
import type { MediaItem, Result } from "@/types/media";

const ANILIST_URL = "https://graphql.anilist.co";

const SEARCH_QUERY = `
query ($search: String, $perPage: Int) {
  Page(page: 1, perPage: $perPage) {
    media(search: $search, type: ANIME, isAdult: false) {
      id
      idMal
      title { romaji english }
      coverImage { large medium }
      episodes
      season
      seasonYear
      averageScore
      status
      format
      studios(isMain: true) { nodes { name } }
    }
  }
}
`;

export async function searchAnilist(query: string): Promise<Result<MediaItem[]>> {
  const response = await fetchJson(ANILIST_URL, {
    method: "POST",
    body: JSON.stringify({
      query: SEARCH_QUERY,
      variables: { search: query, perPage: SEARCH_LIMIT },
    }),
    timeoutMs: 12000,
    retries: 1,
  });

  if (!response.ok) {
    return response;
  }
  if (
    !isRecord(response.data) ||
    !isRecord(response.data.data) ||
    !isRecord(response.data.data.Page) ||
    !Array.isArray(response.data.data.Page.media)
  ) {
    return { ok: false, error: "Unexpected AniList response" };
  }

  const items = response.data.data.Page.media
    .map((entry) => mapAnilistAnime(entry))
    .filter((item): item is MediaItem => item !== null);

  return { ok: true, data: items };
}
