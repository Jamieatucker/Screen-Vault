export function episodeCountLabel(count: number | null): string {
  if (count === null || !Number.isFinite(count) || count < 0) {
    return "Episodes unknown";
  }
  if (count === 1) {
    return "1 episode";
  }
  return `${Math.floor(count)} episodes`;
}

export function compactSearchFields(title: string, episodeCount: number | null): {
  title: string;
  episodes: string;
} {
  return {
    title: title.trim() || "Untitled",
    episodes: episodeCountLabel(episodeCount),
  };
}
