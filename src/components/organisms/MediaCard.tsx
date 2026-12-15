"use client";

import { useState } from "react";
import { Button } from "@/components/atoms/Button";
import { Badge } from "@/components/atoms/Badge";
import { CoverArt } from "@/components/atoms/CoverArt";
import { MediaFacts } from "@/components/molecules/MediaFacts";
import { UserRating } from "@/components/molecules/UserRating";
import { animeFormatBadge } from "@/lib/anime-format";
import { DEFAULT_SHELF, SHELF_LABELS } from "@/lib/constants";
import { capitalizeSeasonLabel } from "@/lib/seasons";
import { isWatchShelf, WATCH_SHELVES, type MediaItem, type WatchShelf } from "@/types/media";

interface MediaCardProps {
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
  onDetails?: () => void;
}

export function MediaCard({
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
  onDetails,
}: MediaCardProps) {
  const [addShelf, setAddShelf] = useState<WatchShelf>(DEFAULT_SHELF);
  const progressLabel =
    item.episodeCount === null
      ? `${episodesWatched} watched`
      : `${episodesWatched} / ${item.episodeCount}`;
  const formatBadge = animeFormatBadge(item);
  const displayItem =
    item.mediaType === "anime"
      ? { ...item, season: capitalizeSeasonLabel(item.season) }
      : item;

  return (
    <article className="vault-card vault-enter overflow-hidden rounded-xl border border-lions-silver/40 bg-lions-panel shadow-card">
      <div className="relative aspect-[2/3] w-full bg-lions-navy">
        <CoverArt src={item.coverUrl} alt={`${item.title} cover art`} />
        {formatBadge ? (
          <span className="absolute left-2 top-2">
            <Badge tone="blue">{formatBadge}</Badge>
          </span>
        ) : null}
      </div>
      <div className="space-y-3 p-3">
        <div className="flex items-start justify-between gap-2">
          <h2 className="min-w-0 flex-1 break-words text-base font-bold leading-snug text-lions-white">
            {item.title}
          </h2>
          {shelf ? (
            <span className="shrink-0">
              <Badge tone="silver">{SHELF_LABELS[shelf]}</Badge>
            </span>
          ) : null}
        </div>
        <MediaFacts item={displayItem} />
        {onDetails ? (
          <Button variant="ghost" className="w-full" onClick={onDetails}>
            Details
          </Button>
        ) : null}
        {saved && onMove && onRemove && shelf ? (
          <div className="space-y-2">
            {onProgress ? (
              <div className="rounded-lg border border-lions-silver/30 p-2">
                <p className="text-sm text-lions-silver">Episode progress</p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <Button
                    variant="ghost"
                    aria-label={`Decrease progress for ${item.title}`}
                    onClick={() => onProgress(-1)}
                    disabled={episodesWatched <= 0}
                  >
                    −
                  </Button>
                  <p className="min-w-0 flex-1 text-center text-sm font-semibold text-lions-white">
                    {progressLabel}
                  </p>
                  <Button
                    variant="secondary"
                    aria-label={`Increase progress for ${item.title}`}
                    onClick={() => onProgress(1)}
                    disabled={item.episodeCount !== null && episodesWatched >= item.episodeCount}
                  >
                    +
                  </Button>
                </div>
              </div>
            ) : null}
            {onRate ? (
              <UserRating
                title={item.title}
                userRating={userRating}
                catalogRating={item.rating.value}
                catalogSource={item.rating.source}
                onChange={onRate}
              />
            ) : null}
            <label className="block text-sm text-lions-silver">
              Move to
              <select
                className="mt-1 min-h-11 w-full rounded-lg border border-lions-silver bg-lions-navy px-3 text-base text-lions-white"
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
            <Button variant="ghost" className="w-full" onClick={onRemove}>
              Remove
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            <label className="block text-sm text-lions-silver">
              Add to
              <select
                className="mt-1 min-h-11 w-full rounded-lg border border-lions-silver bg-lions-navy px-3 text-base text-lions-white"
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
              className="w-full"
              onClick={() => onAdd?.(addShelf)}
              disabled={busy || saved}
            >
              {saved ? "Already on your scroll" : busy ? "Adding..." : `Add to ${SHELF_LABELS[addShelf]}`}
            </Button>
          </div>
        )}
      </div>
    </article>
  );
}
