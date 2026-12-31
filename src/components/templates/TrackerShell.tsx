"use client";

import { useEffect, useMemo, useState } from "react";
import { Toast } from "@/components/molecules/Toast";
import { MediaDetailsModal } from "@/components/organisms/MediaDetailsModal";
import { SearchPanel } from "@/components/organisms/SearchPanel";
import { ShelfBoard } from "@/components/organisms/ShelfBoard";
import { SHELF_LABELS } from "@/lib/constants";
import { enrichMediaItem } from "@/lib/search";
import { firstOccupiedShelf } from "@/lib/shelf-preference";
import { openOnlyShelf, openShelf, toggleShelfOpen, type ShelfOpenState } from "@/lib/shelf-open";
import { firstShelfPages, resetShelfPages, setShelfPage, type ShelfPageState } from "@/lib/shelf-pages";
import { useViewPrefs } from "@/hooks/useViewPrefs";
import type { useWatchlist } from "@/hooks/useWatchlist";
import type { MediaItem, MediaType, WatchEntry, WatchShelf } from "@/types/media";

type WatchlistApi = ReturnType<typeof useWatchlist>;

interface TrackerShellProps {
  mediaType: MediaType;
  watchlist: WatchlistApi;
}

export function TrackerShell({ mediaType, watchlist }: TrackerShellProps) {
  const { ready, list, get, addItem, changeShelf, changeProgress, deleteItem, rateItem, state } =
    watchlist;
  const { prefs, prefsReady, setPageSize, setOpenShelvesForType } = useViewPrefs();
  const [openShelves, setOpenShelves] = useState<ShelfOpenState>(() => openOnlyShelf("watching"));
  const [pages, setPages] = useState<ShelfPageState>(firstShelfPages);
  const [addingId, setAddingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [detailsId, setDetailsId] = useState<string | null>(null);

  const savedIds = useMemo(
    () => new Set(state.entries.map((entry) => entry.item.id)),
    [state.entries],
  );
  const detailsEntry = detailsId ? get(detailsId) : undefined;

  // Restore saved dropdowns after prefs load. First visit still opens the first occupied shelf.
  // Do not re-run on every entries mutation — that would fight manual dropdown toggles.
  useEffect(() => {
    if (!ready || !prefsReady) {
      return;
    }
    const saved = prefs.openShelvesByType[mediaType];
    setOpenShelves(saved ?? openOnlyShelf(firstOccupiedShelf(state.entries, mediaType)));
    setPages(resetShelfPages());
    setDetailsId(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sample entries only on mediaType/ready/prefsReady
  }, [mediaType, ready, prefsReady]);

  useEffect(() => {
    setPages(resetShelfPages());
    setDetailsId(null);
  }, [prefs.pageSize]);

  useEffect(() => {
    if (detailsId && !get(detailsId)) {
      setDetailsId(null);
    }
  }, [detailsId, get, state.entries]);

  function handleToggleShelf(shelf: WatchShelf) {
    const next = toggleShelfOpen(openShelves, shelf);
    setOpenShelves(next);
    setOpenShelvesForType(mediaType, next);
    setDetailsId(null);
  }

  async function handleAdd(item: MediaItem, nextShelf: WatchShelf) {
    if (!ready) {
      return;
    }
    setAddingId(item.id);
    // Optimistic: put the search hit on the shelf immediately, then enrich metadata.
    addItem(item, nextShelf);
    const nextOpen = openShelf(openShelves, nextShelf);
    setOpenShelves(nextOpen);
    setOpenShelvesForType(mediaType, nextOpen);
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

  return (
    <div className="space-y-6">
      <SearchPanel
        mediaType={mediaType}
        savedIds={savedIds}
        addingId={addingId}
        onAdd={(item, nextShelf) => {
          void handleAdd(item, nextShelf);
        }}
        getEntry={(itemId) => get(itemId)}
        onMoveSaved={(itemId, nextShelf) => changeShelf(itemId, nextShelf)}
        onProgressSaved={(itemId, delta) => changeProgress(itemId, delta)}
        onRateSaved={(itemId, rating) => rateItem(itemId, rating)}
        onRemoveSaved={(itemId) => deleteItem(itemId)}
      />
      <ShelfBoard
        mediaType={mediaType}
        ready={ready}
        list={list}
        pageSize={prefs.pageSize}
        openShelves={openShelves}
        pages={pages}
        onToggleShelf={handleToggleShelf}
        onPageChange={(shelf, page) => setPages((current) => setShelfPage(current, shelf, page))}
        onPageSizeChange={setPageSize}
        onOpenDetails={openDetails}
      />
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
