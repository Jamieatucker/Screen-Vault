import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "..");

function read(relativePath: string): string {
  return readFileSync(path.join(root, relativePath), "utf8");
}

describe("PWA responsiveness audit fixes", () => {
  it("keeps search query state local so typing does not rebuild the shelf shell", () => {
    const search = read("src/components/organisms/SearchPanel.tsx");
    const shell = read("src/components/templates/TrackerShell.tsx");
    expect(search.includes('useState("")')).toBe(true);
    expect(search.includes("Updating results")).toBe(true);
    expect(shell.includes("onQueryChange")).toBe(false);
    expect(shell.includes("const [query")).toBe(false);
  });

  it("adds titles before catalog enrichment finishes", () => {
    const shell = read("src/components/templates/TrackerShell.tsx");
    expect(shell.includes("addItem(item, nextShelf)")).toBe(true);
    expect(shell.includes("enrichMediaItem")).toBe(true);
    const enrichIndex = shell.indexOf("await enrichMediaItem");
    const firstAddIndex = shell.indexOf("addItem(item, nextShelf)");
    expect(firstAddIndex).toBeGreaterThan(-1);
    expect(enrichIndex).toBeGreaterThan(firstAddIndex);
  });

  it("coalesces vault writes and skips disk reparse on the hot path", () => {
    const watchlist = read("src/hooks/useWatchlist.ts");
    const idb = read("src/lib/idb.ts");
    expect(watchlist.includes("SAVE_DEBOUNCE_MS")).toBe(true);
    expect(watchlist.includes("knownExisting")).toBe(true);
    expect(idb.includes("knownExisting")).toBe(true);
  });

  it("prompts before a new service worker takes over", () => {
    const sw = read("public/sw.js");
    const hook = read("src/hooks/useServiceWorker.ts");
    expect(sw.includes("screenvault-shell-v14")).toBe(true);
    expect(sw.includes('"./sw.js"')).toBe(false);
    expect(sw.includes('SKIP_WAITING')).toBe(true);
    expect(hook.includes("updateReady")).toBe(true);
    expect(hook.includes("SKIP_WAITING")).toBe(true);
  });

  it("uses mobile-native viewport, touch, and safe-area patterns", () => {
    const css = read("src/app/globals.css");
    const layout = read("src/app/layout.tsx");
    const manifest = JSON.parse(read("public/manifest.json")) as {
      orientation?: string;
      start_url: string;
    };
    expect(css.includes("touch-action: manipulation")).toBe(true);
    expect(css.includes("env(safe-area-inset-top)")).toBe(true);
    expect(css.includes("animation: vaultGradient")).toBe(false);
    expect(layout.includes("min-h-dvh")).toBe(true);
    expect(layout.includes('viewportFit: "cover"')).toBe(true);
    expect(manifest.orientation).toBe("portrait");
    expect(manifest.start_url.includes("source=pwa")).toBe(true);
  });
});
