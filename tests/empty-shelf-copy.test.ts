import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { emptyShelfTitle } from "@/lib/empty-shelf-copy";
import { MEDIA_TYPES, WATCH_SHELVES } from "@/types/media";

const root = path.resolve(__dirname, "..");

describe("emptyShelfTitle", () => {
  it("capitalizes the media label and drops the redundant on before the shelf", () => {
    expect(emptyShelfTitle("anime", "on_hold")).toBe("No Anime On Hold");
    expect(emptyShelfTitle("anime", "watching")).toBe("No Anime Watching");
    expect(emptyShelfTitle("tv", "completed")).toBe("No TV Shows Completed");
    expect(emptyShelfTitle("movie", "plan_to_watch")).toBe("No Movies Planned to Watch");
    expect(emptyShelfTitle("anime", "plan_to_watch")).toBe("No Anime Planned to Watch");
    expect(emptyShelfTitle("tv", "plan_to_watch")).toBe("No TV Shows Planned to Watch");
    expect(emptyShelfTitle("movie", "dropped")).toBe("No Movies Dropped");
  });

  it("never lowercases media labels or inserts on before the shelf name", () => {
    for (const mediaType of MEDIA_TYPES) {
      for (const shelf of WATCH_SHELVES) {
        const title = emptyShelfTitle(mediaType, shelf);
        expect(title.startsWith("No ")).toBe(true);
        expect(title.includes(" on ")).toBe(false);
        expect(title).not.toMatch(/No [a-z]/);
      }
    }
  });

  it("is used by TrackerShell for EmptyShelf titles", () => {
    const shell = readFileSync(path.join(root, "src/components/templates/TrackerShell.tsx"), "utf8");
    expect(shell.includes("emptyShelfTitle")).toBe(true);
    expect(shell.includes("toLowerCase()} on ${")).toBe(false);
  });
});
