import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { choosePersistedState } from "@/lib/idb";
import {
  isBrowserOffline,
  OFFLINE_IMPORT_MESSAGE,
  OFFLINE_SEARCH_MESSAGE,
  readPersistentStorage,
  requestPersistentStorage,
} from "@/lib/offline";
import { emptyState } from "@/lib/schema";
import { readState, upsertEntry, writeState } from "@/lib/storage";
import type { MediaItem } from "@/types/media";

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

const anime: MediaItem = {
  id: "jikan:1",
  source: "jikan",
  sourceId: "1",
  mediaType: "anime",
  title: "Cowboy Bebop",
  coverUrl: null,
  season: "spring 1998",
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

describe("offline list persistence", () => {
  it("treats navigator.onLine false as offline", () => {
    expect(isBrowserOffline(false)).toBe(true);
    expect(isBrowserOffline(true)).toBe(false);
    expect(isBrowserOffline(undefined)).toBe(false);
  });

  it("asks the browser to keep stored data from eviction", async () => {
    let persisted = false;
    const storage = {
      persist: async () => {
        persisted = true;
        return true;
      },
      persisted: async () => persisted,
    };
    expect(await requestPersistentStorage(storage)).toBe(true);
    expect(persisted).toBe(true);
    expect(await requestPersistentStorage(null)).toBe(false);
    expect(await readPersistentStorage({ persisted: async () => true })).toBe(true);
    expect(await readPersistentStorage(null)).toBe(false);
  });

  it("keeps the saved list in localStorage after the app is reopened", () => {
    const storage = new MemoryStorage();
    const saved = upsertEntry(emptyState(), anime);
    writeState(storage, saved);
    const reopened = choosePersistedState(undefined, readState(storage));
    expect(reopened.entries).toHaveLength(1);
    expect(reopened.entries[0]?.item.title).toBe("Cowboy Bebop");
  });

  it("explains that search and a first AniList import need the network", () => {
    expect(OFFLINE_SEARCH_MESSAGE).toContain("Search needs the internet");
    expect(OFFLINE_SEARCH_MESSAGE).toContain("saved list");
    expect(OFFLINE_IMPORT_MESSAGE).toContain("AniList import needs the internet");
  });

  it("caches the app shell for offline reopen and leaves catalog search on the network", () => {
    const sw = readFileSync(path.join(root, "public/sw.js"), "utf8");
    expect(sw).toContain("screenvault-shell-v14");
    expect(sw).not.toContain('"./sw.js"');
    expect(sw).toContain("SKIP_WAITING");
    expect(sw).toContain('request.mode === "navigate"');
    expect(sw).toContain("caches.match(\"./index.html\")");
    expect(sw).toContain("isCatalog");
    expect(sw).toContain("fetch(request).catch(() => Response.error())");
    expect(sw).not.toContain("caches.match(request).then((cached) => cached || Response.error())");
    expect(sw).toContain(".catch(() => cached || Response.error())");
  });
});
