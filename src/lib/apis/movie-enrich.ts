import { fetchJson, isRecord } from "@/lib/http";
import { parseWikiInfobox, pickImdbRating } from "@/lib/wiki";
import type { MediaItem } from "@/types/media";

export async function enrichMovieFromWikipedia(item: MediaItem): Promise<MediaItem> {
  const query = [item.title, item.year ? String(item.year) : "", "film"].filter(Boolean).join(" ");
  const searchUrl =
    "https://en.wikipedia.org/w/api.php?" +
    new URLSearchParams({
      action: "query",
      list: "search",
      srsearch: query,
      srlimit: "3",
      format: "json",
      origin: "*",
    }).toString();

  const search = await fetchJson(searchUrl, { retries: 0, timeoutMs: 10000 });
  if (!search.ok || !isRecord(search.data) || !isRecord(search.data.query) || !Array.isArray(search.data.query.search)) {
    return item;
  }

  const titles = search.data.query.search
    .map((entry) => (isRecord(entry) && typeof entry.title === "string" ? entry.title : null))
    .filter((title): title is string => Boolean(title));
  const page =
    titles.find((title) => title.toLowerCase().includes("film")) ?? titles[0] ?? null;
  if (!page) {
    return item;
  }

  const parseUrl =
    "https://en.wikipedia.org/w/api.php?" +
    new URLSearchParams({
      action: "parse",
      page,
      prop: "wikitext",
      format: "json",
      origin: "*",
    }).toString();
  const parsed = await fetchJson(parseUrl, { retries: 0, timeoutMs: 10000 });
  if (
    !parsed.ok ||
    !isRecord(parsed.data) ||
    !isRecord(parsed.data.parse) ||
    !isRecord(parsed.data.parse.wikitext) ||
    typeof parsed.data.parse.wikitext["*"] !== "string"
  ) {
    return item;
  }

  const facts = parseWikiInfobox(parsed.data.parse.wikitext["*"]);
  return {
    ...item,
    director: facts.director ?? item.director,
    studio: facts.studio ?? item.studio,
    runtimeMinutes: facts.runtimeMinutes ?? item.runtimeMinutes,
  };
}

export async function enrichMovieRatingFromWikidata(item: MediaItem): Promise<MediaItem> {
  if (!item.sourceId.startsWith("tt")) {
    return item;
  }

  const lookupUrl =
    "https://www.wikidata.org/w/api.php?" +
    new URLSearchParams({
      action: "query",
      list: "search",
      srsearch: `haswbstatement:P345=${item.sourceId}`,
      format: "json",
      origin: "*",
    }).toString();
  const lookup = await fetchJson(lookupUrl, { retries: 0, timeoutMs: 8000 });
  if (
    !lookup.ok ||
    !isRecord(lookup.data) ||
    !isRecord(lookup.data.query) ||
    !Array.isArray(lookup.data.query.search) ||
    !isRecord(lookup.data.query.search[0]) ||
    typeof lookup.data.query.search[0].title !== "string"
  ) {
    return item;
  }

  const entityId = lookup.data.query.search[0].title;
  const entityUrl =
    "https://www.wikidata.org/w/api.php?" +
    new URLSearchParams({
      action: "wbgetentities",
      ids: entityId,
      props: "claims",
      format: "json",
      origin: "*",
    }).toString();
  const entity = await fetchJson(entityUrl, { retries: 0, timeoutMs: 8000 });
  if (!entity.ok || !isRecord(entity.data) || !isRecord(entity.data.entities)) {
    return item;
  }

  const record = entity.data.entities[entityId];
  if (!isRecord(record) || !isRecord(record.claims)) {
    return item;
  }

  const rating = pickImdbRating(record.claims.P444);
  if (rating === null) {
    return item;
  }

  return {
    ...item,
    rating: { source: "IMDb", value: rating },
  };
}
