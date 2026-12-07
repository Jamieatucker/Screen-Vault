import { describe, expect, it } from "vitest";
import { emptyState } from "@/lib/schema";
import { upsertEntry } from "@/lib/storage";
import { parseVaultBackup, serializeVaultBackup } from "@/lib/vault-backup";
import { canOverwriteVault } from "@/lib/vault-guard";
import type { MediaItem } from "@/types/media";

const anime: MediaItem = {
  id: "jikan:1",
  source: "jikan",
  sourceId: "1",
  mediaType: "anime",
  title: "Cowboy Bebop",
  coverUrl: null,
  season: "Spring 1998",
  episodeCount: 26,
  studio: "Sunrise",
  director: null,
  rating: { source: "MAL", value: 8.75 },
  isAiring: false,
  year: 1998,
  runtimeMinutes: null,
  statusLabel: "Finished Airing",
  format: "TV",
};

describe("vault write guard and backup", () => {
  it("refuses an empty write over a populated vault unless the user cleared it", () => {
    const saved = upsertEntry(emptyState(), anime);
    expect(canOverwriteVault(saved, emptyState(), false)).toBe(false);
    expect(canOverwriteVault(saved, emptyState(), true)).toBe(true);
    expect(canOverwriteVault(emptyState(), emptyState(), false)).toBe(true);
    expect(canOverwriteVault(saved, saved, false)).toBe(true);
  });

  it("round-trips a vault backup and rejects unrelated JSON", () => {
    const saved = upsertEntry(emptyState(), anime);
    const restored = parseVaultBackup(serializeVaultBackup(saved));
    expect(restored?.entries[0]?.item.title).toBe("Cowboy Bebop");
    expect(parseVaultBackup("{")).toBeNull();
    expect(parseVaultBackup('{"hello":true}')).toBeNull();
  });
});
