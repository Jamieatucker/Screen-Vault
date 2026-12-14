# Media Details Modal

## Summary

Tapping **Details** on compact shelves, card shelves, or search results opens an AniList-style popup modal. The modal shows cover art, title, episodes, studio, catalog rating (via dense `MediaFacts`), and either vault controls or add-to-shelf controls. On phones and desktop the panel sizes to its content (centered over a dimmed backdrop), with a side-by-side cover/meta row and compact progress/rating controls. Escape, Close, and backdrop click dismiss it.

## User journey

See [diagrams/media-details-modal.md](../diagrams/media-details-modal.md).

## Components to change

| Area | File | Role |
| --- | --- | --- |
| Modal shell | `src/components/organisms/MediaDetailsModal.tsx` | `<dialog>`, focus/scroll lock, Close / Escape / backdrop |
| Body layout | `src/components/molecules/MediaDetailsBody.tsx` | Side-by-side cover + dense facts + compact actions |
| Progress | `src/components/molecules/CompactEpisodeProgress.tsx` | Single-row − / count / + for modal height |
| Rating | `src/components/molecules/CompactUserRating.tsx` | Slim slider + clear link for modal height |
| Facts | `src/components/molecules/MediaFacts.tsx` | `layout="dense"` for modal metadata |
| Shelf host | `src/components/templates/TrackerShell.tsx` | `detailsId` state; compact/card Details open modal |
| Search host | `src/components/organisms/SearchPanel.tsx` | Details on compact rows and cards; modal add/edit |
| Card | `src/components/organisms/MediaCard.tsx` | Optional `onDetails`; no inline Compact collapse |
| Styles | `src/app/globals.css` | `.media-details-dialog` + backdrop |
| Tests | `tests/media-details-modal.test.ts`, `tests/compact-view.test.ts` | Structure, security, wiring |

## Security

- No `dangerouslySetInnerHTML`; titles and facts render as text nodes.
- Cover images use `CoverArt` (`<img>` with catalog URLs only from mapped `MediaItem`).
- Modal uses native `<dialog>` focus management; body scroll locks while open.
