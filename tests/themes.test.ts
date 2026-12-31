import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  DEFAULT_THEME,
  THEME_IDS,
  THEME_PALETTES,
  isThemeId,
  parseThemeId,
  readStoredTheme,
  writeStoredTheme,
} from "@/lib/themes";

class MemoryStorage {
  private store = new Map<string, string>();
  getItem(key: string): string | null {
    return this.store.get(key) ?? null;
  }
  setItem(key: string, value: string): void {
    this.store.set(key, value);
  }
}

describe("gradient themes", () => {
  it("ships the eight requested color themes as gradients", () => {
    expect(THEME_IDS).toEqual(["red", "yellow", "green", "black", "blue", "white", "purple", "pink"]);
    for (const themeId of THEME_IDS) {
      const palette = THEME_PALETTES[themeId];
      expect(palette.bgGradient.startsWith("linear-gradient")).toBe(true);
      expect(palette.accentGradient.startsWith("linear-gradient")).toBe(true);
      expect(palette.panelGradient.startsWith("linear-gradient")).toBe(true);
    }
  });

  it("falls back to blue for unknown theme values", () => {
    expect(parseThemeId("neon")).toBe(DEFAULT_THEME);
    expect(parseThemeId(null)).toBe("blue");
    expect(isThemeId("pink")).toBe(true);
    expect(isThemeId("teal")).toBe(false);
  });

  it("persists and restores a chosen theme", () => {
    const storage = new MemoryStorage();
    expect(readStoredTheme(storage)).toBe("blue");
    writeStoredTheme(storage, "purple");
    expect(readStoredTheme(storage)).toBe("purple");
  });

  it("keeps yellow muted text light enough for the gold header", () => {
    expect(THEME_PALETTES.yellow.muted.toLowerCase()).not.toBe("#3f2e05");
    expect(THEME_PALETTES.yellow.muted.toLowerCase()).toBe("#fde68a");
  });

  it("keeps white-theme accent labels white on the dark accent gradient", () => {
    expect(THEME_PALETTES.white.onAccent.toUpperCase()).toBe("#FFFFFF");
    expect(THEME_PALETTES.white.accentDark.toLowerCase()).toBe("#0f172a");
    const overrides = readFileSync(path.resolve(__dirname, "..", "src/app/theme-overrides.css"), "utf8");
    expect(overrides.includes("var(--theme-on-accent)")).toBe(true);
    expect(overrides.includes(".bg-lions-blue.text-lions-white")).toBe(true);
    const tabBar = readFileSync(
      path.resolve(__dirname, "..", "src/components/organisms/BottomTabBar.tsx"),
      "utf8",
    );
    expect(tabBar.includes("var(--theme-on-accent)")).toBe(true);
  });

  it("wires Tailwind lion colors to live theme CSS variables", () => {
    const config = readFileSync(path.resolve(__dirname, "..", "tailwind.config.ts"), "utf8");
    expect(config.includes("--theme-text")).toBe(true);
    expect(config.includes("--theme-bg")).toBe(true);
    expect(config.includes("color-mix")).toBe(true);
    const overrides = readFileSync(path.resolve(__dirname, "..", "src/app/theme-overrides.css"), "utf8");
    expect(overrides.includes("var(--theme-text)")).toBe(true);
    expect(overrides.includes("var(--theme-bg)")).toBe(true);
  });
});
