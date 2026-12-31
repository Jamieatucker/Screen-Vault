import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describeRatingComparison } from "@/lib/ratings";

const root = path.resolve(__dirname, "..");

describe("compact details controls", () => {
  it("keeps rating comparison text available for the compact rating row", () => {
    expect(describeRatingComparison(8, 7, "MAL")).toContain("above");
    expect(describeRatingComparison(null, 7, "MAL")).toContain("MAL");
  });

  it("sizes the modal panel to its content with a dimmed backdrop", () => {
    const css = readFileSync(path.join(root, "src/app/globals.css"), "utf8");
    expect(css).toMatch(/\.media-details-panel\s*\{[^}]*height:\s*auto/s);
    expect(css).toContain("92dvh");
    expect(css).toContain("align-items: center");
    expect(css).toContain(".media-details-dialog::backdrop");
    expect(css).not.toContain("height: 100dvh");
  });
});
