import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { STORAGE_KEY } from "@/lib/constants";
import { parseShelfOpenState } from "@/lib/shelf-open";
import {
  DEFAULT_VIEW_PREFS,
  VIEW_STORAGE_KEY,
  parseViewPrefs,
  readViewPrefs,
  writeViewPrefs,
} from "@/lib/view-prefs";

const root = path.resolve(__dirname, "..");

class MemoryStorage {
  readonly writes: string[] = [];
  private store = new Map<string, string>();
  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.writes.push(key);
    this.store.set(key, value);
  }
}

describe("persisted shelf dropdowns", () => {
  it("restores a complete open-state map and rejects partial flags", () => {
    expect(
      parseShelfOpenState({
        watching: false,
        completed: true,
        on_hold: false,
        dropped: false,
        plan_to_watch: true,
      }),
    ).toEqual({
      watching: false,
      completed: true,
      on_hold: false,
      dropped: false,
      plan_to_watch: true,
    });
    expect(parseShelfOpenState({ watching: true })).toBeNull();
  });

  it("keeps open shelves per media type in view prefs", () => {
    const parsed = parseViewPrefs({
      pageSize: 25,
      openShelvesByType: {
        anime: {
          watching: false,
          completed: true,
          on_hold: false,
          dropped: false,
          plan_to_watch: false,
        },
        tv: { watching: true },
      },
    });
    expect(parsed.pageSize).toBe(25);
    expect(parsed.openShelvesByType.anime?.completed).toBe(true);
    expect(parsed.openShelvesByType.tv).toBeUndefined();
  });
});

describe("view prefs stay off the vault key", () => {
  it("writes only the view prefs key", () => {
    const storage = new MemoryStorage();
    writeViewPrefs(storage, {
      ...DEFAULT_VIEW_PREFS,
      pageSize: 5,
    });
    expect(VIEW_STORAGE_KEY).not.toBe(STORAGE_KEY);
    expect(storage.writes).toEqual([VIEW_STORAGE_KEY]);
    expect(storage.getItem(STORAGE_KEY)).toBeNull();
    expect(readViewPrefs(storage).pageSize).toBe(5);
  });

  it("keeps catalog search from writing the vault", () => {
    const search = readFileSync(path.join(root, "src/hooks/useMediaSearch.ts"), "utf8");
    const panel = readFileSync(path.join(root, "src/components/organisms/SearchPanel.tsx"), "utf8");
    expect(search).toContain("searchCatalog");
    expect(search).not.toContain("savePersistedState");
    expect(search).not.toContain("writeState");
    expect(panel).not.toContain("savePersistedState");
    expect(panel).not.toContain("screenvault.v1");
  });
});
