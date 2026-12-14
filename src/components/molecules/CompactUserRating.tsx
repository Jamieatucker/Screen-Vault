"use client";

import {
  USER_RATING_MAX,
  USER_RATING_MIN,
  USER_RATING_STEP,
  describeRatingComparison,
} from "@/lib/ratings";

interface CompactUserRatingProps {
  title: string;
  userRating: number | null;
  catalogRating: number | null;
  catalogSource: string;
  onChange: (rating: number | null) => void;
}

export function CompactUserRating({
  title,
  userRating,
  catalogRating,
  catalogSource,
  onChange,
}: CompactUserRatingProps) {
  const sliderValue = userRating ?? USER_RATING_MIN;

  return (
    <div className="rounded-lg border border-lions-silver/30 px-2 py-1.5">
      <div className="flex h-4 items-center justify-between gap-2 overflow-hidden">
        <p className="text-[0.65rem] leading-none text-lions-silver">Your rating</p>
        <p className="text-sm font-semibold leading-none text-lions-white">
          {userRating === null ? "—" : `${userRating}/10`}
        </p>
      </div>
      <label className="mt-1 block">
        <span className="sr-only">{`Rate ${title}`}</span>
        <input
          type="range"
          min={USER_RATING_MIN}
          max={USER_RATING_MAX}
          step={USER_RATING_STEP}
          value={sliderValue}
          aria-valuemin={USER_RATING_MIN}
          aria-valuemax={USER_RATING_MAX}
          aria-valuenow={userRating ?? undefined}
          aria-label={`Your rating for ${title}`}
          className="h-6 w-full accent-lions-blue"
          onChange={(event) => onChange(Number(event.target.value))}
        />
      </label>
      <div className="flex items-center justify-between gap-2">
        <p className="min-w-0 truncate text-[0.65rem] leading-tight text-lions-silver">
          {describeRatingComparison(userRating, catalogRating, catalogSource)}
        </p>
        {userRating !== null ? (
          <button
            type="button"
            className="shrink-0 text-[0.65rem] font-semibold text-lions-silver underline-offset-2 hover:text-lions-white hover:underline"
            onClick={() => onChange(null)}
          >
            Clear
          </button>
        ) : null}
      </div>
    </div>
  );
}
