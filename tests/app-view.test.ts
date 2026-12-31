import { describe, expect, it } from "vitest";
import {
  APP_VIEWS,
  DEFAULT_APP_VIEW,
  isAppView,
  isMediaView,
  viewFromHash,
} from "@/lib/app-view";

describe("app view hash routing", () => {
  it("lands on Anime when the hash is empty or unknown", () => {
    expect(viewFromHash("")).toBe(DEFAULT_APP_VIEW);
    expect(viewFromHash("#")).toBe("anime");
    expect(viewFromHash("#library")).toBe("anime");
  });

  it("opens the four bottom-tab views from their hashes", () => {
    expect(APP_VIEWS).toEqual(["anime", "tv", "movie", "settings"]);
    expect(viewFromHash("#anime")).toBe("anime");
    expect(viewFromHash("#tv")).toBe("tv");
    expect(viewFromHash("#movie")).toBe("movie");
    expect(viewFromHash("#settings")).toBe("settings");
  });

  it("sends the old Stats hash into Settings", () => {
    expect(viewFromHash("#stats")).toBe("settings");
    expect(viewFromHash("stats")).toBe("settings");
  });

  it("treats only media hashes as tracker views", () => {
    expect(isAppView("settings")).toBe(true);
    expect(isAppView("stats")).toBe(false);
    expect(isMediaView("anime")).toBe(true);
    expect(isMediaView("settings")).toBe(false);
  });
});
