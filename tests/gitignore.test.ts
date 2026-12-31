import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "..");

function gitignoreLines(): string[] {
  return readFileSync(path.join(root, ".gitignore"), "utf8")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("#"));
}

function matchesIgnore(pattern: string, target: string): boolean {
  const normalizedPattern = pattern.replace(/^\//, "").replace(/\/$/, "");
  const normalizedTarget = target.replace(/\/$/, "");
  return (
    normalizedTarget === normalizedPattern ||
    normalizedTarget.startsWith(`${normalizedPattern}/`)
  );
}

describe("gitignore", () => {
  it("keeps local tooling, build output, and planning files off the GitHub repo", () => {
    const lines = gitignoreLines();
    const required = [
      ".clinerules",
      ".cursor",
      ".cursor/rules",
      "config",
      ".next",
      "node_modules",
      "out",
      "resources",
      "scripts/generate_pwa_icons.py",
      "tasks",
      "docs/MasterPrompt_WebsiteConsultancy.pdf",
      "docs/client-handoff.md",
      "specific_rule_files",
    ];

    for (const entry of required) {
      expect(lines.some((line) => matchesIgnore(line, entry))).toBe(true);
    }
  });
});
