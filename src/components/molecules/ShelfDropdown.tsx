"use client";

import type { ReactNode } from "react";
import { SHELF_LABELS } from "@/lib/constants";
import type { WatchShelf } from "@/types/media";

interface ShelfDropdownProps {
  shelf: WatchShelf;
  count: number;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}

export function ShelfDropdown({ shelf, count, open, onToggle, children }: ShelfDropdownProps) {
  const panelId = `shelf-panel-${shelf}`;
  const label = SHELF_LABELS[shelf];

  return (
    <section className="overflow-hidden rounded-2xl border border-lions-silver/40 bg-lions-panel">
      <h3 className="m-0">
        <button
          type="button"
          className="vault-press flex min-h-11 w-full items-center justify-between gap-3 px-4 py-3 text-left"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
        >
          <span className="text-base font-semibold text-lions-white">{label}</span>
          <span className="flex items-center gap-2 text-sm text-lions-silver">
            <span aria-label={`${count} titles`}>{count}</span>
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              aria-hidden="true"
              className={`transition-transform ${open ? "rotate-180" : ""}`}
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </span>
        </button>
      </h3>
      {open ? (
        <div id={panelId} className="space-y-3 border-t border-lions-silver/30 px-3 py-3">
          {children}
        </div>
      ) : null}
    </section>
  );
}
