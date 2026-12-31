import { DEFAULT_PAGE_SIZE, parsePageSize, type PageSize } from "@/lib/pagination";
import { parseShelfOpenState, type ShelfOpenState } from "@/lib/shelf-open";
import { MEDIA_TYPES, type MediaType } from "@/types/media";

export const VIEW_STORAGE_KEY = "screenvault.view.v1";

export type OpenShelvesByType = Partial<Record<MediaType, ShelfOpenState>>;

export interface ViewPrefs {
  pageSize: PageSize;
  openShelvesByType: OpenShelvesByType;
}

export const DEFAULT_VIEW_PREFS: ViewPrefs = {
  pageSize: DEFAULT_PAGE_SIZE,
  openShelvesByType: {},
};

function parseOpenShelvesByType(value: unknown): OpenShelvesByType {
  if (!value || typeof value !== "object") {
    return {};
  }
  const record = value as Record<string, unknown>;
  const next: OpenShelvesByType = {};
  for (const mediaType of MEDIA_TYPES) {
    const parsed = parseShelfOpenState(record[mediaType]);
    if (parsed) {
      next[mediaType] = parsed;
    }
  }
  return next;
}

export function parseViewPrefs(value: unknown): ViewPrefs {
  if (!value || typeof value !== "object") {
    return { ...DEFAULT_VIEW_PREFS, openShelvesByType: {} };
  }
  const record = value as Record<string, unknown>;
  return {
    pageSize: parsePageSize(record.pageSize),
    openShelvesByType: parseOpenShelvesByType(record.openShelvesByType),
  };
}

export function readViewPrefs(storage: Pick<Storage, "getItem"> | null): ViewPrefs {
  if (!storage) {
    return { ...DEFAULT_VIEW_PREFS, openShelvesByType: {} };
  }
  try {
    const raw = storage.getItem(VIEW_STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_VIEW_PREFS, openShelvesByType: {} };
    }
    return parseViewPrefs(JSON.parse(raw) as unknown);
  } catch {
    return { ...DEFAULT_VIEW_PREFS, openShelvesByType: {} };
  }
}

export function writeViewPrefs(storage: Pick<Storage, "setItem"> | null, prefs: ViewPrefs): void {
  storage?.setItem(VIEW_STORAGE_KEY, JSON.stringify(prefs));
}
