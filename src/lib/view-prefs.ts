import { DEFAULT_PAGE_SIZE, parsePageSize, type PageSize } from "@/lib/pagination";

export const VIEW_STORAGE_KEY = "screenvault.view.v1";
export const LIST_VIEWS = ["comfortable", "compact"] as const;
export type ListView = (typeof LIST_VIEWS)[number];

export interface ViewPrefs {
  searchView: ListView;
  shelfView: ListView;
  pageSize: PageSize;
}

export const DEFAULT_VIEW_PREFS: ViewPrefs = {
  searchView: "compact",
  shelfView: "comfortable",
  pageSize: DEFAULT_PAGE_SIZE,
};

export function isListView(value: unknown): value is ListView {
  return typeof value === "string" && (LIST_VIEWS as readonly string[]).includes(value);
}

export function parseListView(value: unknown, fallback: ListView): ListView {
  return isListView(value) ? value : fallback;
}

export function parseViewPrefs(value: unknown): ViewPrefs {
  if (!value || typeof value !== "object") {
    return { ...DEFAULT_VIEW_PREFS };
  }
  const record = value as Record<string, unknown>;
  return {
    searchView: parseListView(record.searchView, DEFAULT_VIEW_PREFS.searchView),
    shelfView: parseListView(record.shelfView, DEFAULT_VIEW_PREFS.shelfView),
    pageSize: parsePageSize(record.pageSize),
  };
}

export function readViewPrefs(storage: Pick<Storage, "getItem"> | null): ViewPrefs {
  if (!storage) {
    return { ...DEFAULT_VIEW_PREFS };
  }
  try {
    const raw = storage.getItem(VIEW_STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_VIEW_PREFS };
    }
    return parseViewPrefs(JSON.parse(raw) as unknown);
  } catch {
    return { ...DEFAULT_VIEW_PREFS };
  }
}

export function writeViewPrefs(storage: Pick<Storage, "setItem"> | null, prefs: ViewPrefs): void {
  storage?.setItem(VIEW_STORAGE_KEY, JSON.stringify(prefs));
}
