import { describe, expect, it } from "vitest";
import { animeFormatBadge, normalizeAnimeFormat } from "@/lib/anime-format";
import { mapAnilistAnime, mapJikanAnime } from "@/lib/mappers";

describe("anime format badges", () => {
  it("normalizes Jikan and AniList format strings", () => {
    expect(normalizeAnimeFormat("Movie")).toBe("Movie");
    expect(normalizeAnimeFormat("MOVIE")).toBe("Movie");
    expect(normalizeAnimeFormat("ONA")).toBe("ONA");
    expect(normalizeAnimeFormat("TV_SHORT")).toBe("TV");
    expect(normalizeAnimeFormat("")).toBeNull();
    expect(normalizeAnimeFormat(null)).toBeNull();
  });

  it("overlays Anime Movie and ONA badges and leaves series unmarked", () => {
    expect(animeFormatBadge({ mediaType: "anime", format: "Movie" })).toBe("Anime Movie");
    expect(animeFormatBadge({ mediaType: "anime", format: "ONA" })).toBe("ONA");
    expect(animeFormatBadge({ mediaType: "anime", format: "TV" })).toBeNull();
    expect(animeFormatBadge({ mediaType: "tv", format: "Movie" })).toBeNull();
    expect(animeFormatBadge({ mediaType: "anime", format: null })).toBeNull();
  });

  it("maps Naruto as a series and Road to Ninja as an anime movie", () => {
    const series = mapJikanAnime({ mal_id: 20, title: "Naruto", type: "TV", season: "fall", year: 2002 });
    const movie = mapJikanAnime({
      mal_id: 16870,
      title: "Naruto: Shippuden Movie 6 - Road to Ninja",
      type: "Movie",
    });
    expect(series?.format).toBe("TV");
    expect(animeFormatBadge(series!)).toBeNull();
    expect(movie?.format).toBe("Movie");
    expect(animeFormatBadge(movie!)).toBe("Anime Movie");
  });

  it("reads AniList format values, including missing format", () => {
    const ona = mapAnilistAnime({
      id: 1,
      idMal: 1,
      title: { english: "Example ONA" },
      format: "ONA",
      season: "SPRING",
      seasonYear: 2020,
    });
    expect(ona?.format).toBe("ONA");
    expect(ona?.season).toBe("Spring 2020");
    expect(animeFormatBadge(ona!)).toBe("ONA");

    const missing = mapAnilistAnime({
      id: 2,
      title: { romaji: "Unknown Format" },
    });
    expect(missing?.format).toBeNull();
  });
});
