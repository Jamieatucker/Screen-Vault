import { normalizeAnimeFormat } from "@/lib/anime-format";
import { createMediaId, normalizeText, toFiniteNumber } from "@/lib/schema";
import { capitalizeSeasonLabel } from "@/lib/seasons";
import { isRecord } from "@/lib/http";
import type { MediaItem } from "@/types/media";

function namedList(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .map((entry) => (isRecord(entry) && typeof entry.name === "string" ? entry.name : null))
    .filter((name): name is string => Boolean(name));
}

export function mapJikanAnime(raw: unknown): MediaItem | null {
  if (!isRecord(raw) || typeof raw.mal_id !== "number" || typeof raw.title !== "string") {
    return null;
  }

  const images = isRecord(raw.images) ? raw.images : null;
  const jpg = images && isRecord(images.jpg) ? images.jpg : null;
  const coverUrl =
    (jpg && typeof jpg.large_image_url === "string" && jpg.large_image_url) ||
    (jpg && typeof jpg.image_url === "string" && jpg.image_url) ||
    null;

  const seasonParts = [
    typeof raw.season === "string" ? raw.season : null,
    typeof raw.year === "number" ? String(raw.year) : null,
  ].filter((part): part is string => Boolean(part));

  const airing = typeof raw.airing === "boolean" ? raw.airing : null;
  const status = typeof raw.status === "string" ? raw.status : airing ? "Currently Airing" : "Finished";

  return {
    id: createMediaId("jikan", String(raw.mal_id)),
    source: "jikan",
    sourceId: String(raw.mal_id),
    mediaType: "anime",
    title: raw.title,
    coverUrl,
    season: capitalizeSeasonLabel(seasonParts.length > 0 ? seasonParts.join(" ") : null),
    episodeCount: toFiniteNumber(raw.episodes),
    studio: namedList(raw.studios).join(", ") || null,
    director: null,
    rating: { source: "MAL", value: toFiniteNumber(raw.score) },
    isAiring: airing,
    year: toFiniteNumber(raw.year),
    runtimeMinutes: null,
    statusLabel: status,
    format: normalizeAnimeFormat(raw.type),
  };
}

export function formatPersonName(name: string): string {
  const trimmed = name.trim();
  const comma = trimmed.indexOf(",");
  if (comma <= 0 || comma === trimmed.length - 1) {
    return trimmed;
  }
  const last = trimmed.slice(0, comma).trim();
  const first = trimmed.slice(comma + 1).trim();
  return first && last ? `${first} ${last}` : trimmed;
}

export function pickAnimeDirector(staff: unknown): string | null {
  if (!Array.isArray(staff)) {
    return null;
  }

  const directors: string[] = [];
  for (const entry of staff) {
    if (!isRecord(entry) || !isRecord(entry.person) || !Array.isArray(entry.positions)) {
      continue;
    }
    const isDirector = entry.positions.some(
      (position) => typeof position === "string" && position.trim().toLowerCase() === "director",
    );
    if (!isDirector || typeof entry.person.name !== "string") {
      continue;
    }
    directors.push(formatPersonName(entry.person.name));
  }

  return directors.length > 0 ? Array.from(new Set(directors)).join(", ") : null;
}

export function pickDirector(crew: unknown): string | null {
  if (!Array.isArray(crew)) {
    return null;
  }

  const directors: string[] = [];
  const creators: string[] = [];

  for (const entry of crew) {
    if (!isRecord(entry) || typeof entry.type !== "string" || !isRecord(entry.person)) {
      continue;
    }
    const name = typeof entry.person.name === "string" ? entry.person.name : null;
    if (!name) {
      continue;
    }
    const type = entry.type.toLowerCase();
    if (type === "director") {
      directors.push(name);
    } else if (type === "creator") {
      creators.push(name);
    }
  }

  const chosen = directors.length > 0 ? directors : creators;
  return chosen.length > 0 ? Array.from(new Set(chosen)).join(", ") : null;
}

export function mapTvMazeShow(
  raw: unknown,
  extras?: {
    seasonCount?: number | null;
    episodeCount?: number | null;
    director?: string | null;
  },
): MediaItem | null {
  if (!isRecord(raw) || typeof raw.id !== "number" || typeof raw.name !== "string") {
    return null;
  }

  const image = isRecord(raw.image) ? raw.image : null;
  const coverUrl =
    (image && typeof image.original === "string" && image.original) ||
    (image && typeof image.medium === "string" && image.medium) ||
    null;

  const network = isRecord(raw.network) ? raw.network : null;
  const webChannel = isRecord(raw.webChannel) ? raw.webChannel : null;
  const studio =
    (network && typeof network.name === "string" && network.name) ||
    (webChannel && typeof webChannel.name === "string" && webChannel.name) ||
    null;

  const rating = isRecord(raw.rating) ? toFiniteNumber(raw.rating.average) : null;
  const status = typeof raw.status === "string" ? raw.status : "Unknown";
  const isAiring = status.toLowerCase() === "running";
  const premiered = typeof raw.premiered === "string" ? raw.premiered : null;
  const year = premiered ? toFiniteNumber(premiered.slice(0, 4)) : null;
  const seasonCount = extras?.seasonCount ?? null;
  const season =
    seasonCount && seasonCount > 0
      ? `${seasonCount} season${seasonCount === 1 ? "" : "s"}`
      : year
        ? String(year)
        : null;

  return {
    id: createMediaId("tvmaze", String(raw.id)),
    source: "tvmaze",
    sourceId: String(raw.id),
    mediaType: "tv",
    title: raw.name,
    coverUrl,
    season,
    episodeCount: extras?.episodeCount ?? null,
    studio,
    director: extras?.director ?? null,
    rating: { source: "TVMaze", value: rating },
    isAiring,
    year,
    runtimeMinutes: toFiniteNumber(raw.runtime) ?? toFiniteNumber(raw.averageRuntime),
    statusLabel: status,
    format: null,
  };
}

function personNames(value: unknown): string | null {
  if (typeof value === "string") {
    return normalizeText(value);
  }
  if (isRecord(value) && typeof value.name === "string") {
    return normalizeText(value.name);
  }
  if (!Array.isArray(value)) {
    return null;
  }
  const names = value
    .map((entry) => {
      if (typeof entry === "string") {
        return entry;
      }
      if (isRecord(entry) && typeof entry.name === "string") {
        return entry.name;
      }
      return null;
    })
    .filter((name): name is string => Boolean(name));
  return names.length > 0 ? names.join(", ") : null;
}

export function mapFreeApiMovie(raw: unknown): MediaItem | null {
  if (!isRecord(raw) || typeof raw.title !== "string" || typeof raw.id !== "string") {
    return null;
  }
  const type = typeof raw.type === "string" ? raw.type.toLowerCase() : "movie";
  if (type && !type.includes("movie")) {
    return null;
  }

  const year = toFiniteNumber(raw.year);
  return {
    id: createMediaId("fmdb", raw.id),
    source: "fmdb",
    sourceId: raw.id,
    mediaType: "movie",
    title: raw.title,
    coverUrl: typeof raw.poster === "string" ? raw.poster : null,
    season: year ? String(year) : null,
    episodeCount: 1,
    studio: null,
    director: null,
    rating: { source: "IMDb", value: toFiniteNumber(raw.rating) },
    isAiring: false,
    year,
    runtimeMinutes: null,
    statusLabel: year ? "Released" : "Unknown",
    format: null,
  };
}

export function mapFmDbSearchHit(raw: unknown): MediaItem | null {
  if (!isRecord(raw)) {
    return null;
  }
  const title = typeof raw["#TITLE"] === "string" ? raw["#TITLE"] : null;
  const imdbId = typeof raw["#IMDB_ID"] === "string" ? raw["#IMDB_ID"] : null;
  if (!title || !imdbId) {
    return null;
  }

  const year = toFiniteNumber(raw["#YEAR"]);
  return {
    id: createMediaId("fmdb", imdbId),
    source: "fmdb",
    sourceId: imdbId,
    mediaType: "movie",
    title,
    coverUrl: typeof raw["#IMG_POSTER"] === "string" ? raw["#IMG_POSTER"] : null,
    season: year ? String(year) : null,
    episodeCount: 1,
    studio: null,
    director: null,
    rating: { source: "IMDb", value: null },
    isAiring: false,
    year,
    runtimeMinutes: null,
    statusLabel: year ? "Released" : "Unknown",
    format: null,
  };
}

export function mapFmDbDetail(raw: unknown, fallback: MediaItem): MediaItem {
  if (!isRecord(raw)) {
    return fallback;
  }

  const short = isRecord(raw.short) ? raw.short : raw;
  const top = isRecord(raw.top) ? raw.top : null;
  const ratingBlock = isRecord(short.aggregateRating) ? short.aggregateRating : null;
  const year =
    toFiniteNumber(
      typeof short.datePublished === "string" ? short.datePublished.slice(0, 4) : short.datePublished,
    ) ?? fallback.year;

  const studio =
    personNames(short.productionCompany) ||
    personNames(top && top.production) ||
    fallback.studio;

  const duration = typeof short.duration === "string" ? parseIsoDuration(short.duration) : null;

  return {
    ...fallback,
    title: typeof short.name === "string" ? short.name : fallback.title,
    coverUrl: typeof short.image === "string" ? short.image : fallback.coverUrl,
    director: personNames(short.director) ?? fallback.director,
    studio,
    rating: {
      source: "IMDb",
      value: ratingBlock ? toFiniteNumber(ratingBlock.ratingValue) : fallback.rating.value,
    },
    year,
    season: year ? String(year) : fallback.season,
    runtimeMinutes: duration ?? fallback.runtimeMinutes,
    isAiring: false,
    statusLabel: year ? "Released" : fallback.statusLabel,
  };
}

export function parseIsoDuration(value: string): number | null {
  const match = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/i.exec(value.trim());
  if (!match) {
    return null;
  }
  const hours = match[1] ? Number(match[1]) : 0;
  const minutes = match[2] ? Number(match[2]) : 0;
  return hours * 60 + minutes;
}

export function mapAnilistAnime(raw: unknown): MediaItem | null {
  if (!isRecord(raw) || !isRecord(raw.title)) {
    return null;
  }
  const malId = toFiniteNumber(raw.idMal);
  const anilistId = toFiniteNumber(raw.id);
  if (malId === null && anilistId === null) {
    return null;
  }

  const title =
    (typeof raw.title.english === "string" && raw.title.english) ||
    (typeof raw.title.romaji === "string" && raw.title.romaji) ||
    null;
  if (!title) {
    return null;
  }

  const cover = isRecord(raw.coverImage) ? raw.coverImage : null;
  const coverUrl =
    (cover && typeof cover.large === "string" && cover.large) ||
    (cover && typeof cover.medium === "string" && cover.medium) ||
    null;
  const seasonYear = toFiniteNumber(raw.seasonYear);
  const seasonName = typeof raw.season === "string" ? raw.season : null;
  const seasonParts = [seasonName, seasonYear ? String(seasonYear) : null].filter(
    (part): part is string => Boolean(part),
  );
  const studios = isRecord(raw.studios) && Array.isArray(raw.studios.nodes)
    ? namedList(raw.studios.nodes)
    : [];
  const status = typeof raw.status === "string" ? raw.status.replaceAll("_", " ") : "Unknown";
  const sourceId = malId !== null ? String(malId) : `anilist-${anilistId}`;
  const source = malId !== null ? "jikan" : "anilist";

  return {
    id: createMediaId(source, sourceId),
    source,
    sourceId,
    mediaType: "anime",
    title,
    coverUrl,
    season: capitalizeSeasonLabel(seasonParts.length > 0 ? seasonParts.join(" ") : null),
    episodeCount: toFiniteNumber(raw.episodes),
    studio: studios.join(", ") || null,
    director: null,
    rating: {
      source: "AniList",
      value:
        typeof raw.averageScore === "number" && Number.isFinite(raw.averageScore)
          ? Math.round((raw.averageScore / 10) * 10) / 10
          : null,
    },
    isAiring: typeof raw.status === "string" ? raw.status === "RELEASING" : null,
    year: seasonYear,
    runtimeMinutes: null,
    statusLabel: status,
    format: normalizeAnimeFormat(raw.format),
  };
}

export function unwrapTvMazeSearch(raw: unknown): unknown[] {
  if (!Array.isArray(raw)) {
    return [];
  }
  return raw
    .map((entry) => (isRecord(entry) ? entry.show : null))
    .filter((show): show is Record<string, unknown> => isRecord(show));
}
