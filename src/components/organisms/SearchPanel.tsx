"use client";

import { Button } from "@/components/atoms/Button";
import { ViewToggle } from "@/components/molecules/ViewToggle";
import { CompactMediaRow } from "@/components/organisms/CompactMediaRow";
import { MediaCard } from "@/components/organisms/MediaCard";
import { MediaGrid } from "@/components/organisms/MediaGrid";
import { SearchSkeleton } from "@/components/organisms/SearchSkeleton";
import { DEFAULT_SHELF, MEDIA_LABELS } from "@/lib/constants";
import { OFFLINE_SEARCH_MESSAGE } from "@/lib/offline";
import { useMediaSearch } from "@/hooks/useMediaSearch";
import type { ListView } from "@/lib/view-prefs";
import type { MediaItem, MediaType, WatchShelf } from "@/types/media";
import { SearchBar } from "@/components/molecules/SearchBar";

interface SearchPanelProps {
  mediaType: MediaType;
  query: string;
  onQueryChange: (value: string) => void;
  savedIds: Set<string>;
  addingId: string | null;
  searchView: ListView;
  onSearchViewChange: (view: ListView) => void;
  onAdd: (item: MediaItem, shelf: WatchShelf) => void;
}

export function SearchPanel({
  mediaType,
  query,
  onQueryChange,
  savedIds,
  addingId,
  searchView,
  onSearchViewChange,
  onAdd,
}: SearchPanelProps) {
  const { results, loading, error } = useMediaSearch(mediaType, query);
  const label = MEDIA_LABELS[mediaType];
  const compact = searchView === "compact";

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
        onChange={onQueryChange}
        label={`Find ${label.toLowerCase()}`}
        placeholder={`Search ${label.toLowerCase()} titles`}
      />
      {loading ? (
        <div role="status" aria-live="polite">
          <span className="sr-only">Searching catalogs</span>
          <SearchSkeleton />
        </div>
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
      {!loading && results.length > 0 && compact ? (
        <div className="space-y-2" data-view="compact-search">
          {results.map((item) => {
            const saved = savedIds.has(item.id);
            const busy = addingId === item.id;
            return (
              <CompactMediaRow
                key={item.id}
                item={item}
                action={
                  <Button
                    className="vault-press shrink-0"
                    disabled={saved || busy}
                    onClick={() => onAdd(item, DEFAULT_SHELF)}
                  >
                    {saved ? "Saved" : busy ? "Adding..." : "Add"}
                  </Button>
                }
              />
            );
          })}
        </div>
      ) : null}
      {!loading && results.length > 0 && !compact ? (
        <MediaGrid>
          {results.map((item) => (
            <MediaCard
              key={item.id}
              item={item}
              saved={savedIds.has(item.id)}
              busy={addingId === item.id}
              onAdd={(shelf) => onAdd(item, shelf)}
            />
          ))}
        </MediaGrid>
      ) : null}
    </section>
  );
}
