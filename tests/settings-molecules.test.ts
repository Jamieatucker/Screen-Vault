import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const root = resolve(process.cwd());

describe("Settings molecules (S3)", () => {
  it("keeps SettingsPanel as a thin composition of section molecules", () => {
    const panel = readFileSync(resolve(root, "src/components/organisms/SettingsPanel.tsx"), "utf8");
    expect(panel).toContain("ThemeSettingsSection");
    expect(panel).toContain("AnilistUsernameImportSection");
    expect(panel).toContain("AnilistJsonImportSection");
    expect(panel).toContain("VaultBackupSection");
    expect(panel).toContain("StatsSection");
    expect(panel).not.toContain("processAnilistAnimeListJson");
    expect(panel).not.toContain("fetchAnilistAnimeList");
  });

  it("houses JSON import orchestration in AnilistJsonImportSection", () => {
    const section = readFileSync(
      resolve(root, "src/components/molecules/AnilistJsonImportSection.tsx"),
      "utf8",
    );
    expect(section).toContain("processAnilistAnimeListJson");
    expect(section).toContain("byteLength: file.size");
  });
});
