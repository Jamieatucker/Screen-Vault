import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import * as d3 from "d3";
import { mediaTypeBarData, summarizeWatchStats } from "@/lib/stats";
import { emptyState } from "@/lib/schema";
import { upsertEntry } from "@/lib/storage";
import type { MediaItem } from "@/types/media";

const root = path.resolve(__dirname, "..");

const anime: MediaItem = {
  id: "jikan:20",
  source: "jikan",
  sourceId: "20",
  mediaType: "anime",
  title: "Naruto",
  coverUrl: null,
  season: "Fall 2002",
  episodeCount: 220,
  studio: "Studio Pierrot",
  director: null,
  rating: { source: "MAL", value: 8 },
  isAiring: false,
  year: 2002,
  runtimeMinutes: null,
  statusLabel: "Finished Airing",
  format: "TV",
};

describe("D3 stats charts", () => {
  it("lists D3 as an app dependency", () => {
    const pkg = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8")) as {
      dependencies: Record<string, string>;
    };
    expect(pkg.dependencies.d3).toBeTruthy();
  });

  it("builds bar scales from watch-stat counts", () => {
    const state = upsertEntry(emptyState(), anime, "completed");
    const data = mediaTypeBarData(summarizeWatchStats(state));
    const x = d3
      .scaleBand()
      .domain(data.map((datum) => datum.label))
      .range([0, 300])
      .padding(0.2);
    const y = d3.scaleLinear().domain([0, 1]).range([120, 0]);

    expect(x("Anime")).toBeGreaterThanOrEqual(0);
    expect(y(1)).toBe(0);
    expect(data.find((datum) => datum.key === "anime")?.value).toBe(1);
  });

  it("redraws charts from theme CSS variables", () => {
    const source = readFileSync(path.join(root, "src/components/organisms/StatsCharts.tsx"), "utf8");
    expect(source.includes("MutationObserver")).toBe(true);
    expect(source.includes("--theme-accent")).toBe(true);
  });

  it("keeps a linear scale defined when every count is zero", () => {
    const data = mediaTypeBarData(summarizeWatchStats(emptyState()));
    const maxValue = Math.max(1, d3.max(data, (datum) => datum.value) ?? 0);
    const y = d3.scaleLinear().domain([0, maxValue]).range([100, 0]);
    expect(maxValue).toBe(1);
    expect(y(0)).toBe(100);
  });
});
