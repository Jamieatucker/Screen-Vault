"use client";

import { useState } from "react";
import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";
import { CoverArt } from "@/components/atoms/CoverArt";
import { CompactEpisodeProgress } from "@/components/molecules/CompactEpisodeProgress";
import { CompactUserRating } from "@/components/molecules/CompactUserRating";
import { MediaFacts } from "@/components/molecules/MediaFacts";
import { animeFormatBadge } from "@/lib/anime-format";
import { DEFAULT_SHELF, SHELF_LABELS } from "@/lib/constants";
import { capitalizeSeasonLabel } from "@/lib/seasons";
import { isWatchShelf, WATCH_SHELVES, type MediaItem, type WatchShelf } from "@/types/media";

export interface MediaDetailsBodyProps {
  item: MediaItem;
  shelf?: WatchShelf;
  saved: boolean;
  busy?: boolean;
  episodesWatched?: number;
  userRating?: number | null;
  onAdd?: (shelf: WatchShelf) => void;
  onMove?: (shelf: WatchShelf) => void;
  onProgress?: (delta: number) => void;
  onRate?: (rating: number | null) => void;
  onRemove?: () => void;
  titleId?: string;
}

export function MediaDetailsBody({
  item,
  shelf,
  saved,
  busy = false,
  episodesWatched = 0,
  userRating = null,
  onAdd,
  onMove,
  onProgress,
  onRate,
  onRemove,
  titleId,
}: MediaDetailsBodyProps) {
  const [addShelf, setAddShelf] = useState<WatchShelf>(DEFAULT_SHELF);
  const formatBadge = animeFormatBadge(item);
  const displayItem =
    item.mediaType === "anime"
      ? { ...item, season: capitalizeSeasonLabel(item.season) }
      : item;

  return (
    <div className="flex flex-col gap-2.5 sm:gap-4">
      <div className="grid grid-cols-[4.75rem_minmax(0,1fr)] items-start gap-3 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-4">
        <div className="relative aspect-[2/3] w-full shrink-0 overflow-hidden rounded-lg bg-lions-navy sm:rounded-xl">
          <CoverArt src={item.coverUrl} alt={`${item.title} cover art`} />
          {formatBadge ? (
            <span className="absolute left-1 top-1 z-10 scale-90 sm:left-2 sm:top-2 sm:scale-100">
              <Badge tone="blue">{formatBadge}</Badge>
            </span>
          ) : null}
        </div>

        <div className="min-w-0 space-y-1.5 sm:space-y-3">
          <div className="flex flex-wrap items-start gap-x-2 gap-y-1">
            <h2
              id={titleId}
              className="min-w-0 flex-1 break-words text-base font-bold leading-snug text-lions-white sm:text-xl"
            >
              {item.title}
            </h2>
            {shelf ? (
              <span className="shrink-0">
                <Badge tone="silver">{SHELF_LABELS[shelf]}</Badge>
              </span>
            ) : null}
          </div>
          <MediaFacts item={displayItem} layout="dense" />
        </div>
      </div>

      {saved && onMove && onRemove && shelf ? (
        <div className="grid grid-cols-2 gap-2 border-t border-lions-silver/30 pt-2.5 sm:gap-3 sm:pt-4">
          {onProgress ? (
            <CompactEpisodeProgress
              title={item.title}
              episodesWatched={episodesWatched}
              episodeCount={item.episodeCount}
              onProgress={onProgress}
            />
          ) : null}
          {onRate ? (
            <CompactUserRating
              title={item.title}
              userRating={userRating}
              catalogRating={item.rating.value}
              catalogSource={item.rating.source}
              onChange={onRate}
            />
          ) : null}
          <label className="col-span-2 block text-xs text-lions-silver sm:text-sm">
            Move to
            <select
              className="mt-1 min-h-10 w-full rounded-lg border border-lions-silver bg-lions-navy px-3 text-base text-lions-white sm:min-h-11"
              value={shelf}
              onChange={(event) => {
                const nextShelf = event.target.value;
                if (isWatchShelf(nextShelf)) {
                  onMove(nextShelf);
                }
              }}
            >
              {WATCH_SHELVES.map((option) => (
                <option key={option} value={option}>
                  {SHELF_LABELS[option]}
                </option>
              ))}
            </select>
          </label>
          <Button variant="ghost" className="col-span-2 min-h-10 w-full sm:min-h-11" onClick={onRemove}>
            Remove
          </Button>
        </div>
      ) : (
        <div className="space-y-2 border-t border-lions-silver/30 pt-2.5 sm:space-y-3 sm:pt-4">
          <label className="block text-xs text-lions-silver sm:text-sm">
            Add to
            <select
              className="mt-1 min-h-10 w-full rounded-lg border border-lions-silver bg-lions-navy px-3 text-base text-lions-white sm:min-h-11"
              value={addShelf}
              disabled={saved || busy}
              aria-label={`Choose a list for ${item.title}`}
              onChange={(event) => {
                const nextShelf = event.target.value;
                if (isWatchShelf(nextShelf)) {
                  setAddShelf(nextShelf);
                }
              }}
            >
              {WATCH_SHELVES.map((option) => (
                <option key={option} value={option}>
                  {SHELF_LABELS[option]}
                </option>
              ))}
            </select>
          </label>
          <Button
            className="min-h-10 w-full sm:min-h-11"
            onClick={() => onAdd?.(addShelf)}
            disabled={busy || saved}
          >
            {saved
              ? "Already on your scroll"
              : busy
                ? "Adding..."
                : `Add to ${SHELF_LABELS[addShelf]}`}
          </Button>
        </div>
      )}
    </div>
  );
}
