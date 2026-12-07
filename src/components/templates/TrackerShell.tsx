"use client";

import { useEffect, useMemo, useState } from "react";
import { ListPager } from "@/components/molecules/ListPager";
import { ShelfNav } from "@/components/molecules/ShelfNav";
import { Toast } from "@/components/molecules/Toast";
import { ViewToggle } from "@/components/molecules/ViewToggle";
import { CompactMediaRow } from "@/components/organisms/CompactMediaRow";
import { EmptyShelf } from "@/components/organisms/EmptyShelf";
import { MediaCard } from "@/components/organisms/MediaCard";
import { MediaGrid } from "@/components/organisms/MediaGrid";
import { MediaTabs } from "@/components/organisms/MediaTabs";
import { SearchPanel } from "@/components/organisms/SearchPanel";
import { StatsSection } from "@/components/organisms/StatsSection";
import { MEDIA_LABELS, SHELF_LABELS } from "@/lib/constants";
import { paginate } from "@/lib/pagination";
import { enrichMediaItem } from "@/lib/search";
import { useViewPrefs } from "@/hooks/useViewPrefs";
import type { ListView } from "@/lib/view-prefs";
import type { useWatchlist } from "@/hooks/useWatchlist";
import type { MediaItem, MediaType, WatchShelf } from "@/types/media";

type WatchlistApi = ReturnType<typeof useWatchlist>;

interface TrackerShellProps {
  mediaType: MediaType;
  onMediaTypeChange: (mediaType: MediaType) => void;
  watchlist: WatchlistApi;
}

export function TrackerShell({ mediaType, onMediaTypeChange, watchlist }: TrackerShellProps) {
  const { ready, list, get, addItem, changeShelf, changeProgress, deleteItem, rateItem, state } =
    watchlist;
  const { prefs, setSearchView, setShelfView, setPageSize } = useViewPrefs();
  const [shelf, setShelf] = useState<WatchShelf>("watching");
  const [query, setQuery] = useState("");
  const [addingId, setAddingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const entries = list(mediaType, shelf);
  const paged = paginate(entries, page, prefs.pageSize);
  const savedIds = useMemo(
    () => new Set(state.entries.map((entry) => entry.item.id)),
    [state.entries],
  );
  const compact = prefs.shelfView === "compact";

  useEffect(() => {
    setPage(1);
    setExpandedId(null);
  }, [shelf, mediaType, prefs.pageSize, prefs.shelfView]);

  async function handleAdd(item: MediaItem, nextShelf: WatchShelf) {
    if (!ready) {
      return;
    }
    setAddingId(item.id);
    try {
      const detailed = await enrichMediaItem(item);
      addItem(detailed, nextShelf);
      setToast(`${detailed.title} added to ${SHELF_LABELS[nextShelf]}`);
    } catch {
      addItem(item, nextShelf);
      setToast(`${item.title} added to ${SHELF_LABELS[nextShelf]} with catalog basics`);
    } finally {
      setAddingId(null);
      window.setTimeout(() => setToast(null), 2400);
    }
  }

  function chooseShelfView(nextView: ListView) {
    if (nextView === "compact") {
      setExpandedId(null);
    }
    setShelfView(nextView);
  }

  function renderSavedCard(entry: (typeof entries)[number], onCollapse?: () => void) {
    return (
      <MediaCard
        key={entry.item.id}
        item={entry.item}
        shelf={entry.shelf}
        saved={Boolean(get(entry.item.id))}
        episodesWatched={entry.episodesWatched}
        userRating={entry.userRating}
        onMove={(nextShelf) => changeShelf(entry.item.id, nextShelf)}
        onProgress={(delta) => changeProgress(entry.item.id, delta)}
        onRate={(rating) => rateItem(entry.item.id, rating)}
        onRemove={() => deleteItem(entry.item.id)}
        onCollapse={onCollapse}
      />
    );
  }

  return (
    <div className="space-y-6">
      <MediaTabs active={mediaType} onChange={onMediaTypeChange} />
      <SearchPanel
        mediaType={mediaType}
        query={query}
        onQueryChange={setQuery}
        savedIds={savedIds}
        addingId={addingId}
        searchView={prefs.searchView}
        onSearchViewChange={setSearchView}
        onAdd={(item, nextShelf) => {
          void handleAdd(item, nextShelf);
        }}
      />
      <section className="space-y-3" aria-labelledby="shelf-heading">
        <div className="vault-toolbar flex flex-col items-center gap-3 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <h1 id="shelf-heading" className="text-2xl font-bold">
            {MEDIA_LABELS[mediaType]} · {SHELF_LABELS[shelf]}
          </h1>
          <ViewToggle value={prefs.shelfView} onChange={chooseShelfView} label="Saved list layout" />
        </div>
        <ShelfNav active={shelf} onChange={setShelf} />
        {!ready ? (
          <p className="text-center text-sm text-lions-silver">Loading your vault...</p>
        ) : entries.length === 0 ? (
          <EmptyShelf
            title={`No ${MEDIA_LABELS[mediaType].toLowerCase()} on ${SHELF_LABELS[shelf]}`}
            body="Search above, choose a list, and add a title. Plan to Watch is the default list."
          />
        ) : (
          <div className="space-y-3">
            <ListPager
              page={paged.page}
              pageCount={paged.pageCount}
              total={paged.total}
              pageSize={prefs.pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
            {compact ? (
              <div key={`${shelf}-${paged.page}-${prefs.pageSize}`} className="vault-page space-y-2" data-view="compact-shelf">
                {paged.items.map((entry) =>
                  expandedId === entry.item.id ? (
                    renderSavedCard(entry, () => setExpandedId(null))
                  ) : (
                    <CompactMediaRow
                      key={entry.item.id}
                      item={entry.item}
                      onOpen={() => setExpandedId(entry.item.id)}
                      action={
                        <button
                          type="button"
                          className="vault-press min-h-11 shrink-0 rounded-lg border border-lions-silver px-3 text-sm font-semibold text-lions-silver"
                          onClick={() => setExpandedId(entry.item.id)}
                        >
                          Details
                        </button>
                      }
                    />
                  ),
                )}
              </div>
            ) : (
              <MediaGrid key={`${shelf}-${paged.page}-${prefs.pageSize}`}>
                {paged.items.map((entry) => renderSavedCard(entry))}
              </MediaGrid>
            )}
            <ListPager
              page={paged.page}
              pageCount={paged.pageCount}
              total={paged.total}
              pageSize={prefs.pageSize}
              onPageChange={setPage}
              onPageSizeChange={setPageSize}
            />
          </div>
        )}
      </section>
      <StatsSection state={state} ready={ready} />
      <Toast message={toast} />
    </div>
  );
}
