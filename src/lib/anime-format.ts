const FORMAT_ALIASES: Record<string, string> = {
  TV: "TV",
  TV_SHORT: "TV",
  "TV SHORT": "TV",
  MOVIE: "Movie",
  OVA: "OVA",
  ONA: "ONA",
  SPECIAL: "Special",
  TV_SPECIAL: "Special",
  "TV SPECIAL": "Special",
  MUSIC: "Music",
};

export function normalizeAnimeFormat(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }

  const key = trimmed.toUpperCase().replaceAll("-", " ").replaceAll("_", " ");
  const compact = key.replaceAll(" ", "_");
  return FORMAT_ALIASES[compact] ?? FORMAT_ALIASES[key] ?? trimmed;
}

export function animeFormatBadge(item: { mediaType: string; format: string | null }): string | null {
  if (item.mediaType !== "anime" || !item.format) {
    return null;
  }

  const format = normalizeAnimeFormat(item.format);
  if (format === "Movie") {
    return "Anime Movie";
  }
  if (format === "ONA") {
    return "ONA";
  }
  return null;
}
