import { capitalizeSeasonLabel } from "@/lib/seasons";
import type { MediaItem } from "@/types/media";

interface MediaFactsProps {
  item: MediaItem;
}

function fact(label: string, value: string): { label: string; value: string } {
  return { label, value };
}

export function MediaFacts({ item }: MediaFactsProps) {
  const rating =
    item.rating.value === null ? "Unrated" : `${item.rating.value} ${item.rating.source}`;
  const airing =
    item.isAiring === null ? "Unknown" : item.isAiring ? "Airing" : item.statusLabel || "Not airing";

  const rows = [
    fact(
      "Season",
      item.mediaType === "anime" ? (capitalizeSeasonLabel(item.season) ?? "Unknown") : (item.season ?? "Unknown"),
    ),
    fact("Episodes", item.episodeCount === null ? "Unknown" : String(item.episodeCount)),
    fact("Studio", item.studio ?? "Unknown"),
    fact("Director", item.director ?? (item.mediaType === "anime" ? "N/A" : "Unknown")),
    fact("Rating", rating),
    fact("Status", airing),
  ];

  return (
    <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
      {rows.map((row) => (
        <div key={row.label} className="min-w-0">
          <dt className="text-lions-silver">{row.label}</dt>
          <dd className="truncate font-medium text-lions-white">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
