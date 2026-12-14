import { capitalizeSeasonLabel } from "@/lib/seasons";
import type { MediaItem } from "@/types/media";

interface MediaFactsProps {
  item: MediaItem;
  layout?: "compact" | "comfortable" | "dense";
}

function fact(label: string, value: string): { label: string; value: string } {
  return { label, value };
}

export function MediaFacts({ item, layout = "compact" }: MediaFactsProps) {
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

  const valueClass =
    layout === "comfortable"
      ? "break-words font-medium leading-snug text-lions-white"
      : layout === "dense"
        ? "truncate text-xs font-medium leading-tight text-lions-white sm:text-sm sm:leading-snug"
        : "truncate font-medium text-lions-white";

  const rootClass =
    layout === "dense"
      ? "grid grid-cols-2 gap-x-2 gap-y-1 text-xs sm:gap-x-3 sm:gap-y-2 sm:text-sm"
      : "grid grid-cols-2 gap-x-3 gap-y-2 text-sm";

  return (
    <dl className={rootClass}>
      {rows.map((row) => (
        <div key={row.label} className={layout === "dense" ? "min-w-0" : "min-w-0 space-y-0.5"}>
          <dt className={layout === "dense" ? "text-[0.65rem] text-lions-silver sm:text-sm" : "text-lions-silver"}>
            {row.label}
          </dt>
          <dd className={valueClass}>{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
