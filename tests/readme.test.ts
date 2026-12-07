import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "..");

function readme(): string {
  return readFileSync(path.join(root, "README.md"), "utf8");
}

function synopsisSentences(text: string): string[] {
  const afterTitle = text.split("# Screen Vault")[1] ?? "";
  const synopsis = afterTitle.split("## Run on a computer")[0] ?? "";
  return synopsis
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0);
}

describe("README", () => {
  it("keeps the logo, plain-language synopsis, run steps, and docs", () => {
    const text = readme();
    expect(text.includes('src="public/icon-192.png"')).toBe(true);
    expect(text.includes("## Run on a computer")).toBe(true);
    expect(text.includes("npm run dev")).toBe(true);
    expect(text.includes("http://localhost:3000")).toBe(true);
    expect(text.includes("## Run on a phone")).toBe(true);
    expect(text.includes("Add to Home Screen")).toBe(true);
    expect(text.includes("## Docs")).toBe(true);
    expect(text.includes("docs/run-on-mobile.md")).toBe(true);
    expect(text.includes("offline")).toBe(true);
    expect(text.includes("docs/client-handoff.md")).toBe(false);
    expect(text.includes("client-handoff")).toBe(false);
    expect(text.includes("Original Cursor rules Template")).toBe(false);
    expect(text.includes("original Cursor rules template")).toBe(false);
    expect(synopsisSentences(text).length).toBeGreaterThan(0);
    expect(synopsisSentences(text).length).toBeLessThan(5);
  });
});
