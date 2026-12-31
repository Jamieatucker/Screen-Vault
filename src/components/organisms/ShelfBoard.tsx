"use client";

import { ListPager } from "@/components/molecules/ListPager";
import { ShelfDropdown } from "@/components/molecules/ShelfDropdown";
import { CompactMediaRow } from "@/components/organisms/CompactMediaRow";
import { EmptyShelf } from "@/components/organisms/EmptyShelf";
import { MEDIA_LABELS } from "@/lib/constants";
import { emptyShelfTitle } from "@/lib/empty-shelf-copy";
import { paginate, type PageSize } from "@/lib/pagination";
import type { ShelfOpenState } from "@/lib/shelf-open";
import type { ShelfPageState } from "@/lib/shelf-pages";
import { WATCH_SHELVES, type MediaType, type WatchEntry, type WatchShelf } from "@/types/media";

interface ShelfBoardProps {
  mediaType: MediaType;
  ready: boolean;
  list: (mediaType: MediaType, shelf: WatchShelf) => WatchEntry[];
  pageSize: PageSize;
  openShelves: ShelfOpenState;
  pages: ShelfPageState;
  onToggleShelf: (shelf: WatchShelf) => void;
  onPageChange: (shelf: WatchShelf, page: number) => void;
  onPageSizeChange: (pageSize: PageSize) => void;
  onOpenDetails: (entry: WatchEntry) => void;
}

export function ShelfBoard({
  mediaType,
  ready,
  list,
  pageSize,
  openShelves,
  pages,
  onToggleShelf,
  onPageChange,
  onPageSizeChange,
  onOpenDetails,
}: ShelfBoardProps) {
  return (
    <section className="space-y-3" aria-labelledby="shelf-heading">
      <h2 id="shelf-heading" className="text-center text-2xl font-bold sm:text-left">
        {MEDIA_LABELS[mediaType]} lists
      </h2>
      {!ready ? (
        <p className="text-center text-sm text-lions-silver">Loading your vault...</p>
      ) : (
        WATCH_SHELVES.map((shelf) => {
          const entries = list(mediaType, shelf);
          const open = openShelves[shelf];
          // Closed sections hide their rows, so skip slicing until the user expands the list.
          const paged = open ? paginate(entries, pages[shelf], pageSize) : null;
          return (
            <ShelfDropdown
              key={shelf}
              shelf={shelf}
              count={entries.length}
              open={open}
              onToggle={() => onToggleShelf(shelf)}
            >
              {entries.length === 0 || paged === null ? (
                <EmptyShelf
                  title={emptyShelfTitle(mediaType, shelf)}
                  body="Search above, choose a list, and add a title. Plan to Watch is the default list."
                />
              ) : (
                <div className="space-y-3">
                  <div
                    key={`${shelf}-${paged.page}-${pageSize}`}
                    className="vault-page space-y-2"
                    data-view="compact-shelf"
                  >
                    {paged.items.map((entry) => (
                      <CompactMediaRow
                        key={entry.item.id}
                        item={entry.item}
                        onOpen={() => onOpenDetails(entry)}
                        action={
                          <button
                            type="button"
                            className="vault-press min-h-11 shrink-0 rounded-lg border border-lions-silver px-3 text-sm font-semibold text-lions-silver"
                            onClick={() => onOpenDetails(entry)}
                          >
                            Details
                          </button>
                        }
                      />
                    ))}
                  </div>
                  <ListPager
                    page={paged.page}
                    pageCount={paged.pageCount}
                    total={paged.total}
                    pageSize={pageSize}
                    onPageChange={(page) => onPageChange(shelf, page)}
                    onPageSizeChange={onPageSizeChange}
                  />
                </div>
              )}
            </ShelfDropdown>
          );
        })
      )}
    </section>
  );
}
