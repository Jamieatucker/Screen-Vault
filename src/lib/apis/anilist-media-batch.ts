import { fetchJson, isRecord } from "@/lib/http";
import { mapAnilistAnime } from "@/lib/mappers";
import type { MediaItem, Result } from "@/types/media";

const ANILIST_URL = "https://graphql.anilist.co";
const BATCH_SIZE = 50;

const MEDIA_BY_IDS_QUERY = `
query ($ids: [Int], $perPage: Int) {
  Page(page: 1, perPage: $perPage) {
    media(id_in: $ids, type: ANIME) {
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

function chunkIds(ids: number[], size: number): number[][] {
  const chunks: number[][] = [];
  for (let i = 0; i < ids.length; i += size) {
    chunks.push(ids.slice(i, i + size));
  }
  return chunks;
}

export async function fetchAnilistAnimeByIds(ids: number[]): Promise<Result<Map<number, MediaItem>>> {
  const unique = [...new Set(ids.filter((id) => Number.isFinite(id) && id > 0))];
  const byAnilistId = new Map<number, MediaItem>();

  if (unique.length === 0) {
    return { ok: true, data: byAnilistId };
  }

  const batches = chunkIds(unique, BATCH_SIZE);
  for (let index = 0; index < batches.length; index += 1) {
    const batch = batches[index]!;
    if (index > 0) {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    const response = await fetchJson(ANILIST_URL, {
      method: "POST",
      body: JSON.stringify({
        query: MEDIA_BY_IDS_QUERY,
        variables: { ids: batch, perPage: batch.length },
      }),
      timeoutMs: 15000,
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
      return { ok: false, error: "Unexpected AniList media response" };
    }

    for (const raw of response.data.data.Page.media) {
      const item = mapAnilistAnime(raw);
      if (!item || !isRecord(raw) || typeof raw.id !== "number") {
        continue;
      }
      byAnilistId.set(raw.id, item);
    }
  }

  return { ok: true, data: byAnilistId };
}
