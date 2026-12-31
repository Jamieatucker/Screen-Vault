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
    expect(css.includes(".vault-tabbar")).toBe(true);
    expect(css.includes("pointer-events: none")).toBe(true);
    const tabs = css.slice(css.indexOf(".vault-tabbar"), css.indexOf(".vault-row"));
    expect(tabs.includes("box-shadow:")).toBe(true);
    expect(tabs.includes("position: fixed")).toBe(true);
    expect(tabs.includes("safe-area-inset-bottom")).toBe(true);
    expect(tabs.includes("backdrop-filter: blur(16px)")).toBe(true);
    expect(tabs.includes("100vw")).toBe(false);
  });

  it("keeps list paging and compact layout in the shelf board", () => {
    const board = read("src/components/organisms/ShelfBoard.tsx");
    expect(board.includes("ListPager")).toBe(true);
    expect(board.includes("paginate")).toBe(true);
    expect(board.includes('data-view="compact-shelf"')).toBe(true);
    const pager = read("src/components/molecules/ListPager.tsx");
    expect(pager.includes("PAGE_SIZES")).toBe(true);
    expect(pager.includes("Entries per page")).toBe(true);
    expect(pager.includes("vault-pager")).toBe(true);
    expect(pager.includes("justify-self-center")).toBe(true);
    expect(pager.includes("total <= 0")).toBe(true);
    const dropdown = read("src/components/molecules/ShelfDropdown.tsx");
    expect(dropdown.includes("aria-expanded")).toBe(true);
  });
});
