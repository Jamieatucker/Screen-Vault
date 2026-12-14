import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "..");

function read(rel: string): string {
  return readFileSync(path.join(root, rel), "utf8");
}

describe("media details modal", () => {
  it("renders a dialog with labelled title, close control, and shared body", () => {
    const modal = read("src/components/organisms/MediaDetailsModal.tsx");
    const body = read("src/components/molecules/MediaDetailsBody.tsx");
    expect(modal).toContain("<dialog");
    expect(modal).toContain("aria-labelledby");
    expect(modal).toContain('aria-label="Close details"');
    expect(modal).toContain("showModal");
    expect(modal).toContain("MediaDetailsBody");
    expect(modal).toContain("onCancel");
    expect(modal).toContain("ignoreCloseRef");
    expect(modal).toContain("handleNativeClose");
    expect(body).toContain("CoverArt");
    expect(body).toContain("MediaFacts");
    expect(body).toContain('layout="dense"');
    expect(body).toContain("CompactEpisodeProgress");
    expect(body).toContain("CompactUserRating");
    expect(body).toContain("Add to");
  });

  it("keeps display flex only while the dialog is open", () => {
    const css = read("src/app/globals.css");
    expect(css).toContain(".media-details-dialog[open]");
    expect(css).toContain("display: flex");
    expect(css).toContain("align-items: center");
    expect(css).toContain("height: auto");
    expect(css).toContain(".media-details-panel");
  });

  it("uses compact progress and rating controls for viewport fit", () => {
    const progress = read("src/components/molecules/CompactEpisodeProgress.tsx");
    const rating = read("src/components/molecules/CompactUserRating.tsx");
    const body = read("src/components/molecules/MediaDetailsBody.tsx");
    const modal = read("src/components/organisms/MediaDetailsModal.tsx");
    expect(progress).toContain("Progress");
    expect(progress).toContain("!min-h-9");
    expect(rating).toContain("Your rating");
    expect(rating).toContain("Clear");
    expect(body).not.toContain("mt-auto");
    expect(modal).toContain("overflow-hidden");
    expect(modal).toContain("overscroll-contain");
  });

  it("uses a stable cover-and-meta grid without absolute text overlays", () => {
    const body = read("src/components/molecules/MediaDetailsBody.tsx");
    expect(body).toContain("grid-cols-[4.75rem_minmax(0,1fr)]");
    expect(body).toContain("sm:grid-cols-[8.5rem_minmax(0,1fr)]");
    expect(body).toContain("break-words");
    expect(body).toContain("min-w-0");
    expect(body).not.toContain("dangerouslySetInnerHTML");
    expect(body).not.toContain("absolute inset");
  });

  it("blocks unsafe HTML injection paths in the modal stack", () => {
    const modal = read("src/components/organisms/MediaDetailsModal.tsx");
    const facts = read("src/components/molecules/MediaFacts.tsx");
    const cover = read("src/components/atoms/CoverArt.tsx");
    expect(modal).not.toContain("dangerouslySetInnerHTML");
    expect(facts).not.toContain("dangerouslySetInnerHTML");
    expect(cover).toContain("<img");
    expect(cover).toContain("alt={alt}");
  });

  it("wires Details from TrackerShell shelves and SearchPanel results", () => {
    const shell = read("src/components/templates/TrackerShell.tsx");
    const search = read("src/components/organisms/SearchPanel.tsx");
    const card = read("src/components/organisms/MediaCard.tsx");
    expect(shell).toContain("MediaDetailsModal");
    expect(shell).toContain("detailsId");
    expect(shell).toContain("openDetails");
    expect(shell).not.toContain("expandedId");
    expect(shell).not.toContain("onCollapse");
    expect(search).toContain("MediaDetailsModal");
    expect(search).toContain("setDetailsItem");
    expect(search).toContain("Details");
    expect(card).toContain("onDetails");
    expect(card).not.toContain("onCollapse");
  });
});
