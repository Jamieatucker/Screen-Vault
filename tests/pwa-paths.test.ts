import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { appBasePath, publicAsset } from "@/lib/asset-path";

const root = path.resolve(__dirname, "..");

describe("PWA relative paths", () => {
  it("keeps manifest and service worker paths relative", () => {
    const manifest = JSON.parse(readFileSync(path.join(root, "public/manifest.json"), "utf8")) as {
      start_url: string;
      scope: string;
      icons: Array<{ src: string }>;
    };
    const sw = readFileSync(path.join(root, "public/sw.js"), "utf8");

    expect(manifest.start_url.startsWith("./")).toBe(true);
    expect(manifest.scope.startsWith("./")).toBe(true);
    expect(manifest.icons.every((icon) => icon.src.startsWith("./"))).toBe(true);
    expect(sw.includes('"./index.html"')).toBe(true);
    expect(sw.includes('"./manifest.json"')).toBe(true);
    expect(sw.includes("tenrai.org")).toBe(true);
    expect(sw.includes("freeapi.pro")).toBe(true);
    expect(sw.includes("screenvault-shell-v14")).toBe(true);
    expect(sw.includes('request.mode === "navigate"')).toBe(true);
  });

  it("resolves public files from nested GitHub Pages routes", () => {
    expect(publicAsset("icon-192.png", "/")).toBe("./icon-192.png");
    expect(publicAsset("icon-192.png", "/anime/")).toBe("../icon-192.png");
    expect(publicAsset("sw.js", "/MediaTracker/tv/")).toBe("../sw.js");
    expect(appBasePath("/MediaTracker/movies/")).toBe("/MediaTracker/");
  });
});
