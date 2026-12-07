export const PAGE_SIZES = [5, 10, 25, 50] as const;
export type PageSize = (typeof PAGE_SIZES)[number];
export const DEFAULT_PAGE_SIZE: PageSize = 10;

export interface PageSlice<T> {
  items: T[];
  page: number;
  pageCount: number;
  total: number;
  pageSize: PageSize;
}

export function isPageSize(value: unknown): value is PageSize {
  return typeof value === "number" && (PAGE_SIZES as readonly number[]).includes(value);
}

export function parsePageSize(value: unknown): PageSize {
  if (typeof value === "string" && value.trim() !== "") {
    const parsed = Number(value);
    return isPageSize(parsed) ? parsed : DEFAULT_PAGE_SIZE;
  }
  return isPageSize(value) ? value : DEFAULT_PAGE_SIZE;
}

export function pageCount(total: number, pageSize: number): number {
  const safeTotal = Number.isFinite(total) ? Math.max(0, Math.floor(total)) : 0;
  const safeSize = Number.isFinite(pageSize) && pageSize > 0 ? Math.floor(pageSize) : DEFAULT_PAGE_SIZE;
  if (safeTotal === 0) {
    return 1;
  }
  return Math.max(1, Math.ceil(safeTotal / safeSize));
}

export function clampPage(page: number, total: number, pageSize: number): number {
  const count = pageCount(total, pageSize);
  if (!Number.isFinite(page) || page < 1) {
    return 1;
  }
  return Math.min(Math.floor(page), count);
}

export function paginate<T>(items: T[], page: number, pageSize: PageSize): PageSlice<T> {
  const total = items.length;
  const safePage = clampPage(page, total, pageSize);
  const start = (safePage - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    page: safePage,
    pageCount: pageCount(total, pageSize),
    total,
    pageSize,
  };
}
