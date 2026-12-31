import { WATCH_SHELVES, type WatchShelf } from "@/types/media";

export type ShelfOpenState = Record<WatchShelf, boolean>;

export function closedShelfState(): ShelfOpenState {
  return {
    watching: false,
    completed: false,
    on_hold: false,
    dropped: false,
    plan_to_watch: false,
  };
}

/** Opens only the landed shelf so a media tab starts with one MyAniList-style section expanded. */
export function openOnlyShelf(shelf: WatchShelf): ShelfOpenState {
  return { ...closedShelfState(), [shelf]: true };
}

export function toggleShelfOpen(state: ShelfOpenState, shelf: WatchShelf): ShelfOpenState {
  return { ...state, [shelf]: !state[shelf] };
}

export function openShelf(state: ShelfOpenState, shelf: WatchShelf): ShelfOpenState {
  if (state[shelf]) {
    return state;
  }
  return { ...state, [shelf]: true };
}

export function isWatchShelfKey(value: string): value is WatchShelf {
  return (WATCH_SHELVES as readonly string[]).includes(value);
}

/** Returns a complete open-state map, or null when any shelf flag is missing or not boolean. */
export function parseShelfOpenState(value: unknown): ShelfOpenState | null {
  if (!value || typeof value !== "object") {
    return null;
  }
  const record = value as Record<string, unknown>;
  const next = closedShelfState();
  for (const shelf of WATCH_SHELVES) {
    if (typeof record[shelf] !== "boolean") {
      return null;
    }
    next[shelf] = record[shelf];
  }
  return next;
}
