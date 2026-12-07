import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { APP_NAME } from "@/lib/constants";

const root = path.resolve(__dirname, "..");

function read(relativePath: string): string {
  return readFileSync(path.join(root, relativePath), "utf8");
}

describe("Screen Vault rename", () => {
  it("uses Screen Vault as the product name", () => {
    expect(APP_NAME).toBe("Screen Vault");
    const manifest = JSON.parse(read("public/manifest.json")) as { name: string; short_name: string };
    expect(manifest.name).toBe("Screen Vault");
    expect(manifest.short_name).toBe("ScreenVault");
  });

  it("keeps user-facing docs on the new name", () => {
    const files = [
      "docs/architecture.md",
      "docs/product_requirement_docs.md",
      "docs/technical.md",
      "docs/run-on-mobile.md",
      "docs/screen-vault-overview.md",
    ];
    for (const file of files) {
      const text = read(file);
      expect(text.includes("Screen Vault")).toBe(true);
      expect(text.includes("WatchScroll")).toBe(false);
    }
  });
});
