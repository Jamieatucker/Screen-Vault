import { SHELF_LABELS } from "@/lib/constants";
import { WATCH_SHELVES, type WatchShelf } from "@/types/media";

interface ShelfNavProps {
  active: WatchShelf;
  onChange: (shelf: WatchShelf) => void;
}

export function ShelfNav({ active, onChange }: ShelfNavProps) {
  return (
    <div
      className="flex flex-wrap justify-center gap-2 pb-1"
      role="tablist"
      aria-label="Watch shelves"
    >
      {WATCH_SHELVES.map((shelf) => {
        const selected = shelf === active;
        return (
          <button
            key={shelf}
            type="button"
            role="tab"
            aria-selected={selected}
            className={`vault-press min-h-11 shrink-0 rounded-full px-4 text-sm font-semibold ${
              selected
                ? "bg-lions-blue text-lions-white"
                : "bg-lions-panel text-lions-silver border border-lions-silver"
            }`}
            onClick={() => onChange(shelf)}
          >
            {SHELF_LABELS[shelf]}
          </button>
        );
      })}
    </div>
  );
}
