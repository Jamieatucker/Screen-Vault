import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { compactSearchFields, episodeCountLabel } from "@/lib/episodes";
import { DEFAULT_VIEW_PREFS, parseViewPrefs, readViewPrefs, writeViewPrefs } from "@/lib/view-prefs";

const root = path.resolve(__dirname, "..");

class MemoryStorage {
  private store = new Map<string, string>();
  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }
}

describe("compact list view", () => {
  it("labels episode counts for compact rows", () => {
    expect(episodeCountLabel(null)).toBe("Episodes unknown");
    expect(episodeCountLabel(1)).toBe("1 episode");
    expect(episodeCountLabel(24)).toBe("24 episodes");
    expect(episodeCountLabel(-2)).toBe("Episodes unknown");
    expect(compactSearchFields("  Naruto  ", 220)).toEqual({
      title: "Naruto",
      episodes: "220 episodes",
    });
    expect(compactSearchFields("", null).title).toBe("Untitled");
  });

  it("keeps page size and ignores obsolete layout fields", () => {
    expect(DEFAULT_VIEW_PREFS).toEqual({ pageSize: 10, openShelvesByType: {} });
    expect(parseViewPrefs({ searchView: "comfortable", shelfView: "comfortable", pageSize: 25 })).toEqual({
      pageSize: 25,
      openShelvesByType: {},
    });
    expect(parseViewPrefs({ searchView: "grid", pageSize: 7 })).toEqual(DEFAULT_VIEW_PREFS);
  });

  it("persists page size and ignores corrupt storage", () => {
    const storage = new MemoryStorage();
    expect(readViewPrefs(storage)).toEqual(DEFAULT_VIEW_PREFS);
    writeViewPrefs(storage, { pageSize: 50, openShelvesByType: {} });
    expect(readViewPrefs(storage).pageSize).toBe(50);
    storage.setItem("screenvault.view.v1", "{bad");
    expect(readViewPrefs(storage)).toEqual(DEFAULT_VIEW_PREFS);
  });

  it("keeps compact search rows to cover art, title, and episodes", () => {
    const row = readFileSync(path.join(root, "src/components/organisms/CompactMediaRow.tsx"), "utf8");
    expect(row.includes("CoverArt")).toBe(true);
    expect(row.includes("fields.title")).toBe(true);
    expect(row.includes("fields.episodes")).toBe(true);
    expect(row.includes("MediaFacts")).toBe(false);
    const search = readFileSync(path.join(root, "src/components/organisms/SearchPanel.tsx"), "utf8");
    expect(search.includes("CompactMediaRow")).toBe(true);
    expect(search.includes('data-view="compact-search"')).toBe(true);
    expect(search.includes("ViewToggle")).toBe(false);
    expect(search.includes("MediaCard")).toBe(false);
  });

  it("opens a details modal from compact shelf rows instead of a Cards layout", () => {
    const shell = readFileSync(path.join(root, "src/components/templates/TrackerShell.tsx"), "utf8");
    const board = readFileSync(path.join(root, "src/components/organisms/ShelfBoard.tsx"), "utf8");
    expect(shell.includes("MediaDetailsModal")).toBe(true);
    expect(shell.includes("openDetails")).toBe(true);
    expect(shell.includes("detailsId")).toBe(true);
    expect(shell.includes("ViewToggle")).toBe(false);
    expect(board.includes("CompactMediaRow")).toBe(true);
    expect(board.includes("Details")).toBe(true);
    expect(board.includes("MediaCard")).toBe(false);
  });
});
