import { fetchJson, isRecord } from "@/lib/http";
import {
  collectAnilistEntries,
  isAnilistScoreFormat,
  type AnilistScoreFormat,
} from "@/lib/anilist-import";
import type { Result, WatchEntry } from "@/types/media";

const ANILIST_URL = "https://graphql.anilist.co";

const LIST_QUERY = `
query ($userName: String) {
  User(name: $userName) {
    id
    name
    mediaListOptions { scoreFormat }
  }
  MediaListCollection(userName: $userName, type: ANIME) {
    lists {
      name
      status
      entries {
        status
        score
        progress
        media {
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
  }
}
`;

export interface AnilistImportResult {
  userName: string;
  scoreFormat: AnilistScoreFormat;
  entries: WatchEntry[];
}

function graphqlError(payload: unknown): string | null {
  if (!isRecord(payload) || !Array.isArray(payload.errors) || payload.errors.length === 0) {
    return null;
  }
  const first = payload.errors[0];
  if (isRecord(first) && typeof first.message === "string") {
    return first.message;
  }
  return "AniList returned an error";
}

export async function fetchAnilistAnimeList(userName: string): Promise<Result<AnilistImportResult>> {
  const trimmed = userName.trim();
  if (trimmed.length < 2) {
    return { ok: false, error: "Enter an AniList username with at least 2 characters" };
  }

  const response = await fetchJson(ANILIST_URL, {
    method: "POST",
    body: JSON.stringify({
      query: LIST_QUERY,
      variables: { userName: trimmed },
    }),
    timeoutMs: 15000,
    retries: 1,
  });

  if (!response.ok) {
    return response;
  }

  const error = graphqlError(response.data);
  if (error) {
    return { ok: false, error };
  }

  if (!isRecord(response.data) || !isRecord(response.data.data)) {
    return { ok: false, error: "Unexpected AniList list response" };
  }

  const user = response.data.data.User;
  if (!isRecord(user) || typeof user.name !== "string") {
    return { ok: false, error: "AniList user not found or the list is private" };
  }

  const options = isRecord(user.mediaListOptions) ? user.mediaListOptions : null;
  const scoreFormat = isAnilistScoreFormat(options?.scoreFormat)
    ? options.scoreFormat
    : "POINT_10";

  const entries = collectAnilistEntries(response.data.data.MediaListCollection, scoreFormat);
  return {
    ok: true,
    data: {
      userName: user.name,
      scoreFormat,
      entries,
    },
  };
}
