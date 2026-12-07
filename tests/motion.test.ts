import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(__dirname, "..");

function read(relativePath: string): string {
  return readFileSync(path.join(root, relativePath), "utf8");
}

describe("fluid motion styles", () => {
  it("uses transform and opacity animations for cards, pages, toasts, and skeletons", () => {
    const css = read("src/app/globals.css");
    expect(css.includes("@keyframes vaultEnter")).toBe(true);
    expect(css.includes("@keyframes vaultToast")).toBe(true);
    expect(css.includes("@keyframes vaultShimmer")).toBe(true);
    expect(css.includes("translate3d")).toBe(true);
    expect(css.includes("content-visibility: auto")).toBe(true);
    expect(css.includes("prefers-reduced-motion: reduce")).toBe(true);
    expect(css.includes("scroll-padding-top")).toBe(true);
    expect(css.includes(".vault-tabs")).toBe(true);
    expect(css.includes("pointer-events: none")).toBe(true);
    const tabs = css.slice(css.indexOf(".vault-tabs"), css.indexOf(".vault-card"));
    expect(tabs.includes("box-shadow:")).toBe(true);
    expect(tabs.includes("margin-left: -1rem")).toBe(true);
    expect(tabs.includes("padding: 0.5rem 1rem")).toBe(true);
    expect(tabs.includes("background:")).toBe(false);
    expect(tabs.includes("backdrop-filter: blur(10px)")).toBe(true);
    expect(tabs.includes("100vw")).toBe(false);
  });

  it("keeps list paging and compact layout in the tracker shell", () => {
    const shell = read("src/components/templates/TrackerShell.tsx");
    expect(shell.includes("ListPager")).toBe(true);
    expect(shell.includes("paginate")).toBe(true);
    expect(shell.includes('data-view="compact-shelf"')).toBe(true);
    const pager = read("src/components/molecules/ListPager.tsx");
    expect(pager.includes("PAGE_SIZES")).toBe(true);
    expect(pager.includes("Entries per page")).toBe(true);
    expect(pager.includes("vault-pager")).toBe(true);
    expect(pager.includes("items-center")).toBe(true);
    const shelves = read("src/components/molecules/ShelfNav.tsx");
    expect(shelves.includes("justify-center")).toBe(true);
    const search = read("src/components/organisms/SearchPanel.tsx");
    expect(search.includes("vault-toolbar")).toBe(true);
    expect(shell.includes("vault-toolbar")).toBe(true);
  });
});
