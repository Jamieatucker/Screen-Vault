import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "..");

describe("GitHub Pages deploy workflow", () => {
  it("builds and publishes the static out folder", () => {
    const workflow = readFileSync(path.join(root, ".github/workflows/pages.yml"), "utf8");
    expect(workflow).toContain("npm run build");
    expect(workflow).toContain("path: out");
    expect(workflow).toContain("actions/deploy-pages@v4");
  });
});
