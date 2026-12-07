import { describe, expect, it } from "vitest";
import {
  DEFAULT_PAGE_SIZE,
  PAGE_SIZES,
  clampPage,
  isPageSize,
  pageCount,
  paginate,
  parsePageSize,
} from "@/lib/pagination";

describe("shelf pagination", () => {
  it("ships the requested page sizes and a 10-entry default", () => {
    expect(PAGE_SIZES).toEqual([5, 10, 25, 50]);
    expect(DEFAULT_PAGE_SIZE).toBe(10);
    expect(isPageSize(5)).toBe(true);
    expect(isPageSize(7)).toBe(false);
    expect(parsePageSize("25")).toBe(25);
    expect(parsePageSize("nope")).toBe(10);
    expect(parsePageSize(50)).toBe(50);
  });

  it("counts pages for short and large lists", () => {
    expect(pageCount(0, 10)).toBe(1);
    expect(pageCount(1, 10)).toBe(1);
    expect(pageCount(10, 10)).toBe(1);
    expect(pageCount(11, 10)).toBe(2);
    expect(pageCount(100, 25)).toBe(4);
    expect(pageCount(30, 5)).toBe(6);
  });

  it("clamps invalid and overflow page numbers", () => {
    expect(clampPage(0, 40, 10)).toBe(1);
    expect(clampPage(-3, 40, 10)).toBe(1);
    expect(clampPage(9, 40, 10)).toBe(4);
    expect(clampPage(2.8, 40, 10)).toBe(2);
    expect(clampPage(Number.NaN, 40, 10)).toBe(1);
  });

  it("returns only the current page slice", () => {
    const items = Array.from({ length: 23 }, (_, index) => index + 1);
    const first = paginate(items, 1, 10);
    expect(first.items).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(first.pageCount).toBe(3);

    const last = paginate(items, 3, 10);
    expect(last.items).toEqual([21, 22, 23]);
    expect(last.page).toBe(3);

    const overflow = paginate(items, 99, 5);
    expect(overflow.page).toBe(5);
    expect(overflow.items).toEqual([21, 22, 23]);
  });

  it("keeps an empty list on page 1", () => {
    const empty = paginate([], 4, 50);
    expect(empty.items).toEqual([]);
    expect(empty.page).toBe(1);
    expect(empty.pageCount).toBe(1);
    expect(empty.total).toBe(0);
  });
});
