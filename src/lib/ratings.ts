export const USER_RATING_MIN = 1;
export const USER_RATING_MAX = 10;
export const USER_RATING_STEP = 0.5;

export function clampUserRating(value: unknown): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const numeric = typeof value === "number" ? value : typeof value === "string" ? Number(value) : Number.NaN;
  if (!Number.isFinite(numeric)) {
    return null;
  }

  const clamped = Math.min(USER_RATING_MAX, Math.max(USER_RATING_MIN, numeric));
  return Math.round(clamped / USER_RATING_STEP) * USER_RATING_STEP;
}

export function ratingDelta(userRating: number | null, catalogRating: number | null): number | null {
  if (userRating === null || catalogRating === null) {
    return null;
  }
  if (!Number.isFinite(userRating) || !Number.isFinite(catalogRating)) {
    return null;
  }
  return Math.round((userRating - catalogRating) * 100) / 100;
}

export function describeRatingComparison(
  userRating: number | null,
  catalogRating: number | null,
  catalogSource: string,
): string {
  if (userRating === null) {
    return catalogRating === null
      ? "No personal rating yet"
      : `Catalog ${catalogRating} ${catalogSource}`;
  }

  const catalogLabel =
    catalogRating === null ? "catalog unrated" : `${catalogRating} ${catalogSource}`;
  const delta = ratingDelta(userRating, catalogRating);
  if (delta === null) {
    return `You ${userRating} · ${catalogLabel}`;
  }
  if (delta === 0) {
    return `You ${userRating} · matches ${catalogLabel}`;
  }
  const direction = delta > 0 ? "above" : "below";
  return `You ${userRating} · ${Math.abs(delta)} ${direction} ${catalogLabel}`;
}
