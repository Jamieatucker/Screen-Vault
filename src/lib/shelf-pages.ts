import { WATCH_SHELVES, type WatchShelf } from "@/types/media";

export type ShelfPageState = Record<WatchShelf, number>;

export function firstShelfPages(): ShelfPageState {
  return {
    watching: 1,
    completed: 1,
    on_hold: 1,
    dropped: 1,
    plan_to_watch: 1,
  };
}

export function resetShelfPages(): ShelfPageState {
  return firstShelfPages();
}

export function setShelfPage(state: ShelfPageState, shelf: WatchShelf, page: number): ShelfPageState {
  return { ...state, [shelf]: page };
}

export function isCompleteShelfPageState(value: ShelfPageState): boolean {
  return WATCH_SHELVES.every((shelf) => Number.isInteger(value[shelf]) && value[shelf] >= 1);
}
