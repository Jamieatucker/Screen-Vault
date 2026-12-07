import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "..");

describe("mobile PWA run guide", () => {
  it("documents iPhone and Android install steps for the PWA", () => {
    const guide = readFileSync(path.join(root, "docs/run-on-mobile.md"), "utf8");
    expect(guide).toContain("Progressive Web App");
    expect(guide).toContain("Add to Home Screen");
    expect(guide).toContain("Install app");
    expect(guide).toContain("Safari");
    expect(guide).toContain("Chrome");
    expect(guide).toContain("HTTPS");
    expect(guide).toContain("manifest.json");
    expect(guide).toContain("sw.js");
    expect(guide).toContain("offline");
    expect(guide).toContain("npm run build");
  });

  it("keeps the installable display mode in the manifest", () => {
    const manifest = JSON.parse(readFileSync(path.join(root, "public/manifest.json"), "utf8")) as {
      display: string;
      start_url: string;
    };
    expect(manifest.display).toBe("standalone");
    expect(manifest.start_url.startsWith("./")).toBe(true);
    expect(manifest).toMatchObject({ name: "Screen Vault" });
  });
});
