import { describe, expect, it } from "vitest";
import {
  mapAnilistAnime,
  mapFmDbDetail,
  mapFmDbSearchHit,
  mapFreeApiMovie,
  mapJikanAnime,
  mapTvMazeShow,
  parseIsoDuration,
  pickAnimeDirector,
  pickDirector,
  unwrapTvMazeSearch,
} from "@/lib/mappers";

describe("catalog mappers", () => {
  it("maps a Jikan anime into the uniform schema", () => {
    const item = mapJikanAnime({
      mal_id: 1,
      title: "Cowboy Bebop",
      season: "spring",
      year: 1998,
      episodes: 26,
      score: 8.75,
      airing: false,
      status: "Finished Airing",
      studios: [{ name: "Sunrise" }],
      images: { jpg: { large_image_url: "https://cdn.example/bebop.jpg" } },
    });

    expect(item).toMatchObject({
      id: "jikan:1",
      mediaType: "anime",
      title: "Cowboy Bebop",
      season: "Spring 1998",
      format: null,
      episodeCount: 26,
      studio: "Sunrise",
      rating: { source: "MAL", value: 8.75 },
      isAiring: false,
    });
  });

  it("returns null for incomplete Jikan payloads", () => {
    expect(mapJikanAnime({ title: "No id" })).toBeNull();
  });

  it("prefers a TV director and falls back to creator", () => {
    expect(
      pickDirector([
        { type: "Creator", person: { name: "Vince Gilligan" } },
        { type: "Producer", person: { name: "Someone" } },
      ]),
    ).toBe("Vince Gilligan");

    expect(
      pickDirector([
        { type: "Director", person: { name: "Michelle MacLaren" } },
        { type: "Creator", person: { name: "Vince Gilligan" } },
      ]),
    ).toBe("Michelle MacLaren");
  });

  it("maps TV Maze search wrappers and airing status", () => {
    const shows = unwrapTvMazeSearch([
      {
        score: 1,
        show: {
          id: 169,
          name: "Breaking Bad",
          status: "Ended",
          premiered: "2008-01-20",
          runtime: 60,
          rating: { average: 9.2 },
          network: { name: "AMC" },
          image: { original: "https://static.tvmaze.com/bb.jpg" },
        },
      },
    ]);
    const item = mapTvMazeShow(shows[0], {
      seasonCount: 5,
      episodeCount: 62,
      director: "Vince Gilligan",
    });

    expect(item).toMatchObject({
      id: "tvmaze:169",
      mediaType: "tv",
      studio: "AMC",
      season: "5 seasons",
      episodeCount: 62,
      director: "Vince Gilligan",
      rating: { source: "TVMaze", value: 9.2 },
      isAiring: false,
    });
  });

  it("maps FM-DB search hits and enriches detail fields", () => {
    const hit = mapFmDbSearchHit({
      "#TITLE": "Interstellar",
      "#YEAR": 2014,
      "#IMDB_ID": "tt0816692",
      "#IMG_POSTER": "https://example.com/poster.jpg",
    });
    expect(hit?.id).toBe("fmdb:tt0816692");
    expect(hit?.season).toBe("2014");

    const detailed = mapFmDbDetail(
      {
        short: {
          name: "Interstellar",
          image: "https://example.com/poster.jpg",
          datePublished: "2014-11-07",
          duration: "PT2H49M",
          director: [{ name: "Christopher Nolan" }],
          aggregateRating: { ratingValue: 8.7 },
        },
      },
      hit!,
    );

    expect(detailed.director).toBe("Christopher Nolan");
    expect(detailed.rating.value).toBe(8.7);
    expect(detailed.runtimeMinutes).toBe(169);
  });

  it("parses ISO-8601 movie runtimes", () => {
    expect(parseIsoDuration("PT2H49M")).toBe(169);
    expect(parseIsoDuration("nope")).toBeNull();
  });

  it("maps FreeAPI movie hits and skips TV series", () => {
    const movie = mapFreeApiMovie({
      id: "tt0816692",
      title: "Interstellar",
      type: "Movie",
      year: 2014,
      poster: "https://example.com/interstellar.jpg",
    });
    expect(movie).toMatchObject({
      id: "fmdb:tt0816692",
      mediaType: "movie",
      season: "2014",
      coverUrl: "https://example.com/interstellar.jpg",
    });
    expect(
      mapFreeApiMovie({
        id: "tt0903747",
        title: "Breaking Bad",
        type: "TV Series",
        year: 2008,
      }),
    ).toBeNull();
  });

  it("picks only the main anime director from staff credits", () => {
    expect(
      pickAnimeDirector([
        { person: { name: "Date, Hayato" }, positions: ["Director"] },
        { person: { name: "Kimura, Hiroshi" }, positions: ["Episode Director"] },
        { person: { name: "Simone, Jamie" }, positions: ["ADR Director"] },
      ]),
    ).toBe("Hayato Date");
  });

  it("maps AniList anime onto MAL ids when available", () => {
    const item = mapAnilistAnime({
      id: 20,
      idMal: 20,
      title: { english: "Naruto", romaji: "NARUTO" },
      coverImage: { large: "https://example.com/naruto.jpg" },
      episodes: 220,
      season: "FALL",
      seasonYear: 2002,
      averageScore: 80,
      status: "FINISHED",
      studios: { nodes: [{ name: "Studio Pierrot" }] },
    });
    expect(item).toMatchObject({
      id: "jikan:20",
      source: "jikan",
      title: "Naruto",
      episodeCount: 220,
      studio: "Studio Pierrot",
      rating: { source: "AniList", value: 8 },
    });
  });
});
