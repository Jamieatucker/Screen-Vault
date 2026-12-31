# Collapsible shelf lists

Created: 2026-12-31

## What it does

Each media tab shows Watching, Completed, On Hold, Dropped, and Plan to Watch as dropdown sections, similar to MyAniList. Opening a section reveals compact rows. Closing it hides those entries. Search and shelves stay compact; Details opens the full metadata sheet.

## How it was implemented

`ShelfDropdown` is an accordion header with a title count and `aria-expanded`. `ShelfBoard` renders the five shelves in product order. Landing restores saved open sections for that media type, or opens the first occupied shelf on a first visit. Adding a title opens the destination shelf. Open sections persist in `screenvault.view.v1`. The Cards/Compact toggle is gone. The pager appears once, under the open list, and only when that shelf has titles. The page label sits in the center column of a three-part grid.

## How to edit it

- Change shelf order in `WATCH_SHELVES` in `src/types/media.ts`.
- Change accordion chrome in `src/components/molecules/ShelfDropdown.tsx`.
- Change list rendering in `src/components/organisms/ShelfBoard.tsx`.
- Change pager layout in `src/components/molecules/ListPager.tsx`.
