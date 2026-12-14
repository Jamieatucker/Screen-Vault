"use client";

import { useEffect, useId, useLayoutEffect, useRef } from "react";
import { Button } from "@/components/atoms/Button";
import {
  MediaDetailsBody,
  type MediaDetailsBodyProps,
} from "@/components/molecules/MediaDetailsBody";

export interface MediaDetailsModalProps extends MediaDetailsBodyProps {
  open: boolean;
  onClose: () => void;
}

export function MediaDetailsModal({
  open,
  onClose,
  item,
  shelf,
  saved,
  busy,
  episodesWatched,
  userRating,
  onAdd,
  onMove,
  onProgress,
  onRate,
  onRemove,
}: MediaDetailsModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const ignoreCloseRef = useRef(false);
  const titleId = useId();
  const labelId = `${titleId}-label`;

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
      return;
    }

    if (dialog.open) {
      ignoreCloseRef.current = true;
      dialog.close();
      ignoreCloseRef.current = false;
    }
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  if (!open) {
    return null;
  }

  function handleNativeClose() {
    // React Strict Mode (and intentional unmount) calls dialog.close() in effects.
    // Ignore those so parent open state is not cleared before the modal can show.
    if (ignoreCloseRef.current) {
      return;
    }
    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      className="media-details-dialog"
      aria-labelledby={labelId}
      onClose={handleNativeClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
    >
      <div
        className="media-details-panel vault-enter flex flex-col overflow-hidden border border-lions-silver/40 bg-lions-panel shadow-card"
        role="document"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-lions-silver/30 px-3 py-2 sm:px-4 sm:py-3">
          <p className="text-xs font-semibold tracking-wide text-lions-silver sm:text-sm">Details</p>
          <Button
            variant="ghost"
            className="!min-h-9 px-3 text-xs sm:!min-h-11 sm:text-sm"
            aria-label="Close details"
            onClick={onClose}
          >
            Close
          </Button>
        </div>
        <div className="overflow-y-auto overscroll-contain px-3 py-2.5 sm:px-4 sm:py-4">
          <MediaDetailsBody
            item={item}
            shelf={shelf}
            saved={saved}
            busy={busy}
            episodesWatched={episodesWatched}
            userRating={userRating}
            onAdd={onAdd}
            onMove={onMove}
            onProgress={onProgress}
            onRate={onRate}
            onRemove={onRemove}
            titleId={labelId}
          />
        </div>
      </div>
    </dialog>
  );
}
