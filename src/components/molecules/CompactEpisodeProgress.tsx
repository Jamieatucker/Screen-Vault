"use client";

import { Button } from "@/components/atoms/Button";

interface CompactEpisodeProgressProps {
  title: string;
  episodesWatched: number;
  episodeCount: number | null;
  onProgress: (delta: number) => void;
}

export function CompactEpisodeProgress({
  title,
  episodesWatched,
  episodeCount,
  onProgress,
}: CompactEpisodeProgressProps) {
  const progressLabel =
    episodeCount === null ? `${episodesWatched} ep` : `${episodesWatched}/${episodeCount}`;

  return (
    <div className="flex min-h-11 items-center gap-1.5 rounded-lg border border-lions-silver/30 px-1.5 py-1">
      <Button
        variant="ghost"
        className="!min-h-9 w-9 shrink-0 px-0"
        aria-label={`Decrease progress for ${title}`}
        onClick={() => onProgress(-1)}
        disabled={episodesWatched <= 0}
      >
        −
      </Button>
      <div className="min-w-0 flex-1 text-center">
        <p className="text-[0.65rem] leading-none text-lions-silver">Progress</p>
        <p className="truncate text-sm font-semibold leading-tight text-lions-white">{progressLabel}</p>
      </div>
      <Button
        variant="secondary"
        className="!min-h-9 w-9 shrink-0 px-0"
        aria-label={`Increase progress for ${title}`}
        onClick={() => onProgress(1)}
        disabled={episodeCount !== null && episodesWatched >= episodeCount}
      >
        +
      </Button>
    </div>
  );
}
