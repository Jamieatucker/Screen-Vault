"use client";

import { Button } from "@/components/atoms/Button";
import {
  USER_RATING_MAX,
  USER_RATING_MIN,
  USER_RATING_STEP,
  describeRatingComparison,
} from "@/lib/ratings";

interface UserRatingProps {
  title: string;
  userRating: number | null;
  catalogRating: number | null;
  catalogSource: string;
  onChange: (rating: number | null) => void;
}

export function UserRating({
  title,
  userRating,
  catalogRating,
  catalogSource,
  onChange,
}: UserRatingProps) {
  const sliderValue = userRating ?? USER_RATING_MIN;

  return (
    <div className="rounded-lg border border-lions-silver/30 p-2">
      <p className="text-sm text-lions-silver">Your rating</p>
      <label className="mt-2 block">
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
          className="w-full accent-lions-blue"
          onChange={(event) => onChange(Number(event.target.value))}
        />
      </label>
      <p className="mt-1 text-sm font-semibold text-lions-white">
        {userRating === null ? "Unrated" : `${userRating} / 10`}
      </p>
      <p className="text-xs text-lions-silver">
        {describeRatingComparison(userRating, catalogRating, catalogSource)}
      </p>
      {userRating !== null ? (
        <Button variant="ghost" className="mt-2 w-full" onClick={() => onChange(null)}>
          Clear rating
        </Button>
      ) : (
        <p className="mt-1 text-xs text-lions-silver">Move the slider to score this title yourself.</p>
      )}
    </div>
  );
}
