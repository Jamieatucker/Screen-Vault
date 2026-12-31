import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  closedShelfState,
  openOnlyShelf,
  openShelf,
  toggleShelfOpen,
} from "@/lib/shelf-open";
import { firstShelfPages, setShelfPage } from "@/lib/shelf-pages";
import { APP_VIEWS } from "@/lib/app-view";

const root = path.resolve(__dirname, "..");

function read(relativePath: string): string {
  return readFileSync(path.join(root, relativePath), "utf8");
}

describe("collapsible shelf dropdowns", () => {
  it("opens only the landed shelf and can toggle or reveal another list", () => {
    expect(closedShelfState().watching).toBe(false);
    expect(openOnlyShelf("completed")).toEqual({
      watching: false,
      completed: true,
      on_hold: false,
      dropped: false,
      plan_to_watch: false,
    });
    expect(toggleShelfOpen(openOnlyShelf("watching"), "watching").watching).toBe(false);
    expect(openShelf(openOnlyShelf("watching"), "plan_to_watch").plan_to_watch).toBe(true);
  });

  it("keeps independent page numbers for each shelf", () => {
    const pages = setShelfPage(firstShelfPages(), "on_hold", 3);
    expect(pages.on_hold).toBe(3);
    expect(pages.watching).toBe(1);
  });

  it("hides collapsed entries and shows a single bottom pager only when a shelf has titles", () => {
    const dropdown = read("src/components/molecules/ShelfDropdown.tsx");
    const board = read("src/components/organisms/ShelfBoard.tsx");
    const pager = read("src/components/molecules/ListPager.tsx");
    const shell = read("src/components/templates/TrackerShell.tsx");

    expect(dropdown).toContain("aria-expanded={open}");
    expect(dropdown).toContain("{open ? (");
    expect(board).toContain("ShelfDropdown");
    expect(board).toContain("WATCH_SHELVES.map");
    expect(board.match(/<ListPager/g)?.length).toBe(1);
    expect(pager).toContain("if (total <= 0)");
    expect(pager).toContain("sm:grid-cols-[1fr_auto_1fr]");
    expect(pager).toContain("grid-cols-[1fr_auto_1fr]");
    expect(shell).toContain("ShelfBoard");
    expect(shell).not.toContain("ShelfNav");
    expect(shell).not.toContain("ViewToggle");
  });
});

describe("S1-S3 layout guards", () => {
  it("keeps hash routing on the four bottom-tab views", () => {
    expect(APP_VIEWS).toEqual(["anime", "tv", "movie", "settings"]);
    const tabBar = read("src/components/organisms/BottomTabBar.tsx");
    expect(tabBar).toContain("APP_VIEWS.map");
  });

  it("lazy-loads D3 stats from Settings only", () => {
    const settings = read("src/components/organisms/SettingsPanel.tsx");
    const shell = read("src/components/templates/TrackerShell.tsx");
    const board = read("src/components/organisms/ShelfBoard.tsx");
    expect(settings).toContain('lazy(async () =>');
    expect(settings).toContain("StatsSection");
    expect(shell).not.toContain("StatsSection");
    expect(board).not.toContain("d3");
  });
});
