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

  it("defaults search to compact and shelves to cards", () => {
    expect(DEFAULT_VIEW_PREFS.searchView).toBe("compact");
    expect(DEFAULT_VIEW_PREFS.shelfView).toBe("comfortable");
    expect(parseViewPrefs({ searchView: "comfortable", shelfView: "compact", pageSize: 25 })).toEqual({
      searchView: "comfortable",
      shelfView: "compact",
      pageSize: 25,
    });
    expect(parseViewPrefs({ searchView: "grid", pageSize: 7 })).toEqual(DEFAULT_VIEW_PREFS);
  });

  it("persists view preferences and ignores corrupt storage", () => {
    const storage = new MemoryStorage();
    expect(readViewPrefs(storage)).toEqual(DEFAULT_VIEW_PREFS);
    writeViewPrefs(storage, { searchView: "compact", shelfView: "compact", pageSize: 50 });
    expect(readViewPrefs(storage).pageSize).toBe(50);
    expect(readViewPrefs(storage).shelfView).toBe("compact");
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
  });

  it("lets an expanded compact shelf card return to Compact", () => {
    const shell = readFileSync(path.join(root, "src/components/templates/TrackerShell.tsx"), "utf8");
    const card = readFileSync(path.join(root, "src/components/organisms/MediaCard.tsx"), "utf8");
    expect(shell.includes("chooseShelfView")).toBe(true);
    expect(shell.includes('nextView === "compact"')).toBe(true);
    expect(shell.includes("setExpandedId(null)")).toBe(true);
    expect(shell.includes("onCollapse")).toBe(true);
    expect(card.includes("onCollapse")).toBe(true);
    expect(card.includes("Compact")).toBe(true);
  });
});
