"use client";

import { memo, useMemo } from "react";
import { BarChart, DonutChart } from "@/components/organisms/StatsCharts";
import { MEDIA_LABELS, SHELF_LABELS } from "@/lib/constants";
import {
  mediaTypeBarData,
  shelfPieData,
  summarizeWatchStats,
  watchedBarData,
} from "@/lib/stats";
import { MEDIA_TYPES, WATCH_SHELVES, type ScreenVaultState } from "@/types/media";

interface StatsSectionProps {
  state: ScreenVaultState;
  ready: boolean;
}

function StatsSectionComponent({ state, ready }: StatsSectionProps) {
  const stats = useMemo(() => summarizeWatchStats(state), [state]);
  const libraryBars = useMemo(() => mediaTypeBarData(stats), [stats]);
  const watchedBars = useMemo(() => watchedBarData(stats), [stats]);
  const shelfSlices = useMemo(() => shelfPieData(stats), [stats]);

  return (
    <section className="space-y-4" aria-labelledby="stats-heading">
      <div className="text-center sm:text-left">
        <h2 id="stats-heading" className="text-2xl font-bold">
          Watch stats
        </h2>
        <p className="mt-1 text-sm text-lions-silver">
          Counts come from the titles saved on this device. Watching and Completed are treated as titles you watch.
        </p>
      </div>
      {!ready ? (
        <p className="text-center text-sm text-lions-silver">Loading your vault...</p>
      ) : stats.total === 0 ? (
        <p className="rounded-xl border border-dashed border-lions-silver/50 bg-lions-panel px-4 py-8 text-center text-sm text-lions-silver">
          Add anime, TV shows, or movies to see D3 charts for your watch counts.
        </p>
      ) : (
        <>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatTile label="On your scroll" value={String(stats.total)} />
            <StatTile label="Watching" value={String(stats.watching)} />
            <StatTile label="Completed" value={String(stats.completed)} />
            <StatTile
              label="Your average"
              value={stats.averageUserRating === null ? "—" : String(stats.averageUserRating)}
            />
          </dl>
          <div className="grid gap-4 lg:grid-cols-2">
            <article className="rounded-xl border border-lions-silver/40 bg-lions-panel p-3">
              <h3 className="text-sm font-semibold text-lions-white">Titles by type</h3>
              <BarChart data={libraryBars} title="Saved titles by anime, TV, and movies" />
              <ul className="mt-2 grid grid-cols-3 gap-2 text-center text-xs text-lions-silver">
                {MEDIA_TYPES.map((mediaType) => (
                  <li key={mediaType}>
                    {MEDIA_LABELS[mediaType]}: {stats.byMediaType[mediaType]}
                  </li>
                ))}
              </ul>
            </article>
            <article className="rounded-xl border border-lions-silver/40 bg-lions-panel p-3">
              <h3 className="text-sm font-semibold text-lions-white">Titles you watch</h3>
              <BarChart data={watchedBars} title="Watching and completed titles by media type" />
              <p className="mt-2 text-xs text-lions-silver">
                Anime {stats.watchedByMediaType.anime} · TV {stats.watchedByMediaType.tv} · Movies{" "}
                {stats.watchedByMediaType.movie}
              </p>
            </article>
            <article className="rounded-xl border border-lions-silver/40 bg-lions-panel p-3 lg:col-span-2">
              <h3 className="text-sm font-semibold text-lions-white">Shelf mix</h3>
              <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,16rem)_1fr]">
                <DonutChart data={shelfSlices} title="Titles by watch shelf" />
                <ul className="space-y-2 text-sm">
                  {WATCH_SHELVES.map((shelf, index) => (
                    <li key={shelf} className="flex items-center justify-between gap-3 text-lions-silver">
                      <span className="flex items-center gap-2">
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-full"
                          style={{
                            backgroundColor: [
                              "var(--theme-accent)",
                              "var(--theme-muted)",
                              "var(--theme-text)",
                              "var(--theme-accent-dark)",
                              "var(--theme-panel)",
                            ][index],
                          }}
                        />
                        {SHELF_LABELS[shelf]}
                      </span>
                      <span className="font-semibold text-lions-white">{stats.byShelf[shelf]}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </div>
        </>
      )}
    </section>
  );
}

function StatTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-lions-silver/40 bg-lions-panel px-3 py-4">
      <dt className="text-xs text-lions-silver">{label}</dt>
      <dd className="mt-1 text-2xl font-bold text-lions-white">{value}</dd>
    </div>
  );
}

export const StatsSection = memo(StatsSectionComponent);
