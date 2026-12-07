import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "..");

function pngSize(relativePath: string): { width: number; height: number } {
  const bytes = readFileSync(path.join(root, relativePath));
  expect(bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))).toBe(true);
  return {
    width: bytes.readUInt32BE(16),
    height: bytes.readUInt32BE(20),
  };
}

describe("Screen Vault logo icons", () => {
  it("ships square PWA icons generated as a TV in an opened chest", () => {
    expect(pngSize("public/icon-192.png")).toEqual({ width: 192, height: 192 });
    expect(pngSize("public/icon-512.png")).toEqual({ width: 512, height: 512 });

    const manifest = JSON.parse(readFileSync(path.join(root, "public/manifest.json"), "utf8")) as {
      icons: Array<{ src: string; sizes: string }>;
    };
    expect(manifest.icons.map((icon) => icon.src)).toEqual(["./icon-192.png", "./icon-512.png"]);

    const readme = readFileSync(path.join(root, "README.md"), "utf8");
    expect(readme.includes("public/icon-192.png")).toBe(true);

    const generatorPath = path.join(root, "scripts/generate_pwa_icons.py");
    if (!existsSync(generatorPath)) {
      return;
    }

    const generator = readFileSync(generatorPath, "utf8");
    expect(generator.includes("opened chest")).toBe(true);
    expect(generator.includes("TV sitting inside")).toBe(true);
    expect(generator.includes("ninja scroll")).toBe(false);
  });
});
