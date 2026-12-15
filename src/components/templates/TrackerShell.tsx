"use client";

import { lazy, Suspense, useEffect, useMemo, useState, useTransition } from "react";
import { ListPager } from "@/components/molecules/ListPager";
import { ShelfNav } from "@/components/molecules/ShelfNav";
import { Toast } from "@/components/molecules/Toast";
import { ViewToggle } from "@/components/molecules/ViewToggle";
import { CompactMediaRow } from "@/components/organisms/CompactMediaRow";
import { EmptyShelf } from "@/components/organisms/EmptyShelf";
import { MediaCard } from "@/components/organisms/MediaCard";
import { MediaDetailsModal } from "@/components/organisms/MediaDetailsModal";
import { MediaGrid } from "@/components/organisms/MediaGrid";
import { MediaTabs } from "@/components/organisms/MediaTabs";
import { SearchPanel } from "@/components/organisms/SearchPanel";
import { MEDIA_LABELS, SHELF_LABELS } from "@/lib/constants";
import { emptyShelfTitle } from "@/lib/empty-shelf-copy";
import { paginate } from "@/lib/pagination";
import { enrichMediaItem } from "@/lib/search";
import { firstOccupiedShelf } from "@/lib/shelf-preference";
import { useViewPrefs } from "@/hooks/useViewPrefs";
import type { useWatchlist } from "@/hooks/useWatchlist";
import type { MediaItem, MediaType, WatchEntry, WatchShelf } from "@/types/media";

const StatsSection = lazy(async () => {
  const mod = await import("@/components/organisms/StatsSection");
  return { default: mod.StatsSection };
});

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
  const [shelf, setShelf] = useState<WatchShelf>(() =>
    ready ? firstOccupiedShelf(state.entries, mediaType) : "watching",
  );
  const [addingId, setAddingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [, startShelfTransition] = useTransition();

  const entries = list(mediaType, shelf);
  const paged = paginate(entries, page, prefs.pageSize);
  const savedIds = useMemo(
    () => new Set(state.entries.map((entry) => entry.item.id)),
    [state.entries],
  );
  const compact = prefs.shelfView === "compact";
  const detailsEntry = detailsId ? get(detailsId) : undefined;

  // Pick a non-empty shelf when landing on this media tab (or when the vault first becomes ready).
  // Do not re-run on every entries mutation — that would fight manual shelf navigation.
  useEffect(() => {
    if (!ready) {
      return;
    }
    setShelf(firstOccupiedShelf(state.entries, mediaType));
    setPage(1);
    setDetailsId(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sample entries only on mediaType/ready
  }, [mediaType, ready]);

  useEffect(() => {
    setPage(1);
    setDetailsId(null);
  }, [prefs.pageSize, prefs.shelfView]);

  useEffect(() => {
    if (detailsId && !get(detailsId)) {
      setDetailsId(null);
    }
  }, [detailsId, get, state.entries]);

  function selectShelf(nextShelf: WatchShelf) {
    // Reset page in the same event so the first paint is already page 1.
    startShelfTransition(() => {
      setShelf(nextShelf);
      setPage(1);
      setDetailsId(null);
    });
  }

  async function handleAdd(item: MediaItem, nextShelf: WatchShelf) {
    if (!ready) {
      return;
    }
    setAddingId(item.id);
    // Optimistic: put the search hit on the shelf immediately, then enrich metadata.
    addItem(item, nextShelf);
    setToast(`${item.title} added to ${SHELF_LABELS[nextShelf]}`);
    try {
      const detailed = await enrichMediaItem(item);
      addItem(detailed, nextShelf);
    } catch {
      // Basics already saved; enrichment is best-effort.
    } finally {
      setAddingId(null);
      window.setTimeout(() => setToast(null), 2400);
    }
  }

  function openDetails(entry: WatchEntry) {
    setDetailsId(entry.item.id);
  }

  function closeDetails() {
    setDetailsId(null);
  }

  function renderSavedCard(entry: WatchEntry) {
    return (
      <MediaCard
        key={entry.item.id}
        item={entry.item}
        shelf={entry.shelf}
        saved
        episodesWatched={entry.episodesWatched}
        userRating={entry.userRating}
        onMove={(nextShelf) => changeShelf(entry.item.id, nextShelf)}
        onProgress={(delta) => changeProgress(entry.item.id, delta)}
        onRate={(rating) => rateItem(entry.item.id, rating)}
        onRemove={() => deleteItem(entry.item.id)}
        onDetails={() => openDetails(entry)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <MediaTabs active={mediaType} onChange={onMediaTypeChange} />
      <SearchPanel
        mediaType={mediaType}
        savedIds={savedIds}
        addingId={addingId}
        searchView={prefs.searchView}
        onSearchViewChange={setSearchView}
        onAdd={(item, nextShelf) => {
          void handleAdd(item, nextShelf);
        }}
        getEntry={(itemId) => get(itemId)}
        onMoveSaved={(itemId, nextShelf) => changeShelf(itemId, nextShelf)}
        onProgressSaved={(itemId, delta) => changeProgress(itemId, delta)}
        onRateSaved={(itemId, rating) => rateItem(itemId, rating)}
        onRemoveSaved={(itemId) => deleteItem(itemId)}
      />
      <section className="space-y-3" aria-labelledby="shelf-heading">
        <div className="vault-toolbar flex flex-col items-center gap-3 text-center sm:flex-row sm:items-center sm:justify-between sm:text-left">
          <h1 id="shelf-heading" className="text-2xl font-bold">
            {MEDIA_LABELS[mediaType]} · {SHELF_LABELS[shelf]}
          </h1>
          <ViewToggle value={prefs.shelfView} onChange={setShelfView} label="Saved list layout" />
        </div>
        <ShelfNav active={shelf} onChange={selectShelf} />
        {!ready ? (
          <p className="text-center text-sm text-lions-silver">Loading your vault...</p>
        ) : entries.length === 0 ? (
          <EmptyShelf
            title={emptyShelfTitle(mediaType, shelf)}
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
              <div
                key={`${shelf}-${paged.page}-${prefs.pageSize}`}
                className="vault-page space-y-2"
                data-view="compact-shelf"
              >
                {paged.items.map((entry) => (
                  <CompactMediaRow
                    key={entry.item.id}
                    item={entry.item}
                    onOpen={() => openDetails(entry)}
                    action={
                      <button
                        type="button"
                        className="vault-press min-h-11 shrink-0 rounded-lg border border-lions-silver px-3 text-sm font-semibold text-lions-silver"
                        onClick={() => openDetails(entry)}
                      >
                        Details
                      </button>
                    }
                  />
                ))}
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
      <Suspense
        fallback={<p className="text-center text-sm text-lions-silver">Loading watch stats...</p>}
      >
        <StatsSection state={state} ready={ready} />
      </Suspense>
      <Toast message={toast} />
      {detailsEntry ? (
        <MediaDetailsModal
          open
          onClose={closeDetails}
          item={detailsEntry.item}
          shelf={detailsEntry.shelf}
          saved
          episodesWatched={detailsEntry.episodesWatched}
          userRating={detailsEntry.userRating}
          onMove={(nextShelf) => changeShelf(detailsEntry.item.id, nextShelf)}
          onProgress={(delta) => changeProgress(detailsEntry.item.id, delta)}
          onRate={(rating) => rateItem(detailsEntry.item.id, rating)}
          onRemove={() => {
            deleteItem(detailsEntry.item.id);
            closeDetails();
          }}
        />
      ) : null}
    </div>
  );
}
