import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "..");

function read(relativePath: string): string {
  return readFileSync(path.join(root, relativePath), "utf8");
}

describe("iOS bottom tab layout", () => {
  it("keeps four icon tabs persistent at the bottom of the viewport", () => {
    const tabBar = read("src/components/organisms/BottomTabBar.tsx");
    const app = read("src/components/templates/ScreenVaultApp.tsx");
    const css = read("src/app/globals.css");

    expect(tabBar).toContain('aria-label="Primary"');
    expect(tabBar).toContain("APP_VIEWS");
    expect(tabBar).toContain("TabIcon");
    expect(tabBar).toContain("sr-only");
    expect(tabBar).toContain("min-h-11");
    expect(app).toContain("BottomTabBar");
    expect(app).not.toContain("MediaTabs");
    expect(app).not.toContain("onOpenStats");
    expect(css).toContain(".vault-tabbar");
    expect(css).toContain("position: fixed");
    expect(css).toContain("padding-bottom: calc(5.75rem + env(safe-area-inset-bottom))");
  });

  it("stores watch stats inside Settings and removes them from media tabs", () => {
    const settings = read("src/components/organisms/SettingsPanel.tsx");
    const shell = read("src/components/templates/TrackerShell.tsx");
    const header = read("src/components/organisms/AppHeader.tsx");

    expect(settings).toContain("StatsSection");
    expect(shell).not.toContain("StatsSection");
    expect(header).not.toContain("Stats");
    expect(header).not.toContain("Settings");
  });

  it("uses katakana ア for Anime and a clapperboard for Movies", () => {
    const icons = read("src/components/atoms/TabIcon.tsx");
    expect(icons).toContain("Hiragino katakana ア");
    expect(icons).toContain("M20.82 2.58C20.38 2.75");
    expect(icons).toContain("M10.14 6.84C10.21 7.31");
    expect(icons).not.toContain("M4.1 4.35h15.8");
    expect(icons).not.toContain("M10.55 6.7h2.9");
    expect(icons).not.toContain("M5.5 6.4h13");
    expect(icons).toContain("Classic closed clapperboard");
    expect(icons).toContain("M3 10.2 5.35 4.55h13.3L21 10.2");
    expect(icons).not.toContain("m8.1 6.05 1.55 4.15");
  });

  it("opens details as a centered viewport-safe modal on phones", () => {
    const css = read("src/app/globals.css");
    const modal = read("src/components/organisms/MediaDetailsModal.tsx");
    expect(css).toContain("align-items: center");
    expect(css).not.toContain("align-items: flex-end");
    expect(css).not.toContain("media-details-grabber");
    expect(css).toContain("env(safe-area-inset-bottom)");
    expect(css).toContain("max-width: 32rem");
    expect(modal).not.toContain("swipeStartY");
    expect(modal).not.toContain("media-details-grabber");
  });
});
