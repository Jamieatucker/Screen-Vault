# Screen Vault Feature Overview

Screen Vault is a mobile-first media tracker Progressive Web App. It keeps one on-device list of anime, TV shows, and movies, and files each title under Watching, Completed, On Hold, Dropped, or Plan to Watch.

```mermaid
flowchart LR
  Search[Search catalogs with fallbacks] --> Map[Map to MediaItem]
  Map --> Store[Save in IndexedDB]
  Store --> Shelves[Filter by tab and shelf]
  Store --> Stats[D3 watch stats]
  Shelves --> PWA[Installable offline shell]
```

## What it does

The home screen opens Anime from a persistent bottom tab bar with TV, Movies, and Settings. Anime uses katakana ア and Movies a clapperboard. Each media tab has catalog search and five collapsible shelf sections in order. Watch stats live in Settings. Search and saved shelves use compact rows of cover art, title, and episode count. Plan to Watch is the default shelf on add. Details opens a modal with cover art, title, season, episode count, studio, director when the catalog provides it, rating, and airing or release status. Anime seasons are capitalized. Anime movies and ONAs overlay a cover badge. Settings switch animated gradient themes and import a public AniList anime list by username or JSON upsert.

Open shelves page 5, 10, 25, or 50 titles at a time, with the pager once at the bottom. Closing a shelf hides its entries. Details opens a centered modal with metadata and vault controls on phones and desktop. Saved titles track episode progress and a personal 1–10 rating. Stats use D3 charts inside Settings. Imported AniList titles persist locally. Motion uses transform and opacity, and reduced-motion settings turn those effects off. The PWA can reopen the cached shell and saved list offline. Live search needs the network and cannot wipe the vault. Settings can download a backup. Phone steps are in `docs/run-on-mobile.md`.

## Why some catalogs failed

TV Maze works from the browser because `api.tvmaze.com` is up and returns `Access-Control-Allow-Origin: *`. Jikan’s public API at `api.jikan.moe` was discontinued on 1 October 2026, so TLS never completes. Free Movie DB still serves its homepage, but `/search` returns HTTP 400 `SERVER_FAILURE_25` and the error response has no CORS header, so the browser reports a failed fetch.

## How it was implemented

Next.js App Router pages render a shared `TrackerShell`. Anime search tries Jikan, then Tenrai, then AniList. Movie search tries Free Movie DB, then FreeAPI.pro, and fills missing director/studio/rating from Wikipedia and Wikidata. TV search still uses TV Maze. AniList list import uses `MediaListCollection` for a public username. Watchlist CRUD lives in IndexedDB with a `localStorage` backup. Tailwind tokens follow the selected gradient theme, starting from Honolulu blue `#0076B6` and silver `#B0B7BC`. `public/manifest.json` and `public/sw.js` use `./` paths. Python scripts generate the chest-and-TV icons and probe the catalogs. Static export supports GitHub Pages.

## How to edit it

- Change shelf labels or routes in `src/lib/constants.ts`.
- Adjust card fields in `src/components/molecules/MediaFacts.tsx`.
- Update catalog mapping in `src/lib/mappers.ts`.
- Change stats math in `src/lib/stats.ts` and D3 drawing in `src/components/organisms/StatsCharts.tsx`.
- Change page sizes in `src/lib/pagination.ts` and compact labels in `src/lib/episodes.ts`.
- Rebuild icons with `python3 scripts/generate_pwa_icons.py`.
- Run `npm test` after mapper, storage, rating, stats, or progress edits.

Saved titles stay on the current browser. Settings can restore a backup if site data is cleared.
