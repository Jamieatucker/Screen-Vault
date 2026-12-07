import { normalizeText } from "@/lib/schema";

export interface WikiMovieFacts {
  director: string | null;
  studio: string | null;
  runtimeMinutes: number | null;
}

export function parseWikiInfobox(wikitext: string): WikiMovieFacts {
  return {
    director: flattenWikiValue(infoboxField(wikitext, "director")),
    studio: flattenWikiValue(infoboxField(wikitext, "studio")),
    runtimeMinutes: parseRuntimeMinutes(infoboxField(wikitext, "runtime")),
  };
}

export function infoboxField(wikitext: string, field: string): string | null {
  const pattern = new RegExp(`\\|\\s*${field}\\s*=\\s*([\\s\\S]*?)(?=\\n\\s*\\|\\s*[a-zA-Z_]|\\n\\}\\})`, "i");
  const match = pattern.exec(wikitext);
  return match?.[1] ? match[1].trim() : null;
}

export function flattenWikiValue(value: string | null): string | null {
  if (!value) {
    return null;
  }

  const withoutRefs = value.replace(/<ref[\s\S]*?<\/ref>/gi, "").replace(/<ref[^>]*\/>/gi, "");
  const links = Array.from(withoutRefs.matchAll(/\[\[([^\]|#]+)(?:\|([^\]]+))?\]\]/g))
    .map((match) => (match[2] ?? match[1] ?? "").trim())
    .filter((name) => name.length > 0);

  if (links.length > 0) {
    return Array.from(new Set(links)).join(", ");
  }

  const stripped = withoutRefs
    .replace(/\{\{[^{}]*\}\}/g, " ")
    .replace(/'{2,}/g, "")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return normalizeText(stripped);
}

export function parseRuntimeMinutes(value: string | null): number | null {
  if (!value) {
    return null;
  }
  const match = /(\d+)\s*minutes?/i.exec(value);
  if (!match) {
    return null;
  }
  const minutes = Number(match[1]);
  return Number.isFinite(minutes) ? minutes : null;
}

export function pickImdbRating(claims: unknown): number | null {
  if (!Array.isArray(claims)) {
    return null;
  }

  for (const claim of claims) {
    if (!isClaim(claim)) {
      continue;
    }
    const value = claim.mainsnak?.datavalue?.value;
    if (typeof value !== "string") {
      continue;
    }
    const match = /^(\d+(?:\.\d+)?)\s*\/\s*10$/.exec(value.trim());
    if (!match) {
      continue;
    }
    const sourceId = claim.qualifiers?.P447?.[0]?.datavalue?.value?.id;
    if (sourceId && sourceId !== "Q37312") {
      continue;
    }
    const rating = Number(match[1]);
    if (Number.isFinite(rating)) {
      return rating;
    }
  }

  return null;
}

function isClaim(value: unknown): value is {
  mainsnak?: { datavalue?: { value?: unknown } };
  qualifiers?: { P447?: Array<{ datavalue?: { value?: { id?: string } } }> };
} {
  return typeof value === "object" && value !== null;
}
