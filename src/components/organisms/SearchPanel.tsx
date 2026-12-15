"use client";

import { memo, useState } from "react";
import { Button } from "@/components/atoms/Button";
import { SearchBar } from "@/components/molecules/SearchBar";
import { ViewToggle } from "@/components/molecules/ViewToggle";
import { CompactMediaRow } from "@/components/organisms/CompactMediaRow";
import { MediaCard } from "@/components/organisms/MediaCard";
import { MediaDetailsModal } from "@/components/organisms/MediaDetailsModal";
import { MediaGrid } from "@/components/organisms/MediaGrid";
import { SearchSkeleton } from "@/components/organisms/SearchSkeleton";
import { DEFAULT_SHELF, MEDIA_LABELS } from "@/lib/constants";
import { OFFLINE_SEARCH_MESSAGE } from "@/lib/offline";
import { useMediaSearch } from "@/hooks/useMediaSearch";
import type { ListView } from "@/lib/view-prefs";
import type { MediaItem, MediaType, WatchEntry, WatchShelf } from "@/types/media";

interface SearchPanelProps {
  mediaType: MediaType;
  savedIds: ReadonlySet<string>;
  addingId: string | null;
  searchView: ListView;
  onSearchViewChange: (view: ListView) => void;
  onAdd: (item: MediaItem, shelf: WatchShelf) => void;
  getEntry: (itemId: string) => WatchEntry | undefined;
  onMoveSaved: (itemId: string, shelf: WatchShelf) => void;
  onProgressSaved: (itemId: string, delta: number) => void;
  onRateSaved: (itemId: string, rating: number | null) => void;
  onRemoveSaved: (itemId: string) => void;
}

function SearchPanelComponent({
  mediaType,
  savedIds,
  addingId,
  searchView,
  onSearchViewChange,
  onAdd,
  getEntry,
  onMoveSaved,
  onProgressSaved,
  onRateSaved,
  onRemoveSaved,
}: SearchPanelProps) {
  // Local query keeps keystrokes out of TrackerShell / shelf / stats re-renders.
  const [query, setQuery] = useState("");
  const { results, loading, error } = useMediaSearch(mediaType, query);
  const [detailsItem, setDetailsItem] = useState<MediaItem | null>(null);
  const label = MEDIA_LABELS[mediaType];
  const compact = searchView === "compact";
  const detailsEntry = detailsItem ? getEntry(detailsItem.id) : undefined;
  const detailsSaved = detailsItem ? savedIds.has(detailsItem.id) : false;
  const showSkeleton = loading && results.length === 0;
  const showStaleHint = loading && results.length > 0;

  return (
    <section className="vault-enter space-y-3" aria-labelledby="search-heading">
      <div className="vault-toolbar flex flex-col items-center gap-3 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
        <h2 id="search-heading" className="text-lg font-semibold">
          Search {label}
        </h2>
        <ViewToggle value={searchView} onChange={onSearchViewChange} label="Search result layout" />
      </div>
      <SearchBar
        value={query}
        onChange={setQuery}
        label={`Find ${label.toLowerCase()}`}
        placeholder={`Search ${label.toLowerCase()} titles`}
      />
      {showSkeleton ? (
        <div role="status" aria-live="polite">
          <span className="sr-only">Searching catalogs</span>
          <SearchSkeleton />
        </div>
      ) : null}
      {showStaleHint ? (
        <p className="text-center text-sm text-lions-silver" role="status" aria-live="polite">
          Updating results…
        </p>
      ) : null}
      {error ? (
        <p className="rounded-lg border border-lions-silver/40 bg-lions-panel px-3 py-2 text-sm text-lions-silver">
          {error === OFFLINE_SEARCH_MESSAGE
            ? error
            : `Catalog search failed: ${error}. Saved titles on this device are still available.`}
        </p>
      ) : null}
      {!loading && query.trim().length >= 2 && results.length === 0 && !error ? (
        <p className="text-center text-sm text-lions-silver">No matches yet. Try another title.</p>
      ) : null}
      {results.length > 0 && compact ? (
        <div className="space-y-2" data-view="compact-search">
          {results.map((item) => {
            const saved = savedIds.has(item.id);
            const busy = addingId === item.id;
            return (
              <CompactMediaRow
                key={item.id}
                item={item}
                onOpen={() => setDetailsItem(item)}
                action={
                  <div className="flex w-[7.5rem] shrink-0 flex-col gap-2">
                    <button
                      type="button"
                      className="vault-press min-h-11 w-full rounded-lg border border-lions-silver px-3 text-sm font-semibold text-lions-silver"
                      onClick={() => setDetailsItem(item)}
                    >
                      Details
                    </button>
                    <Button
                      className="vault-press w-full"
                      disabled={saved || busy}
                      onClick={() => onAdd(item, DEFAULT_SHELF)}
                    >
                      {saved ? "Saved" : busy ? "Adding..." : "Add"}
                    </Button>
                  </div>
                }
              />
            );
          })}
        </div>
      ) : null}
      {results.length > 0 && !compact ? (
        <MediaGrid>
          {results.map((item) => (
            <MediaCard
              key={item.id}
              item={item}
              saved={savedIds.has(item.id)}
              busy={addingId === item.id}
              onAdd={(shelf) => onAdd(item, shelf)}
              onDetails={() => setDetailsItem(item)}
            />
          ))}
        </MediaGrid>
      ) : null}
      {detailsItem ? (
        <MediaDetailsModal
          open
          onClose={() => setDetailsItem(null)}
          item={detailsEntry?.item ?? detailsItem}
          shelf={detailsEntry?.shelf}
          saved={detailsSaved}
          busy={addingId === detailsItem.id}
          episodesWatched={detailsEntry?.episodesWatched}
          userRating={detailsEntry?.userRating ?? null}
          onAdd={(shelf) => {
            onAdd(detailsItem, shelf);
            setDetailsItem(null);
          }}
          onMove={
            detailsSaved
              ? (shelf) => onMoveSaved(detailsItem.id, shelf)
              : undefined
          }
          onProgress={
            detailsSaved
              ? (delta) => onProgressSaved(detailsItem.id, delta)
              : undefined
          }
          onRate={
            detailsSaved
              ? (rating) => onRateSaved(detailsItem.id, rating)
              : undefined
          }
          onRemove={
            detailsSaved
              ? () => {
                  onRemoveSaved(detailsItem.id);
                  setDetailsItem(null);
                }
              : undefined
          }
        />
      ) : null}
    </section>
  );
}

export const SearchPanel = memo(SearchPanelComponent);
