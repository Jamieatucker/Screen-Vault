# Screen Vault Architecture

## Architecture Diagram (Conceptual)

```mermaid
flowchart TB
  subgraph Device["Browser / installed PWA"]
    UI["Next.js App Router UI"]
    Tabs["Bottom tab bar"]
    Stats["D3 watch stats in Settings"]
    IDB["IndexedDB vault store"]
    LS["localStorage screenvault.v1 backup"]
    SW["sw.js cache + offline shell"]
    Tabs --> UI
    UI --> IDB
    UI --> Stats
    IDB --> LS
    Stats --> IDB
    SW --> UI
  end

  subgraph Adapters["Catalog adapters"]
    Jikan["Jikan v4"]
    Tenrai["Tenrai Jikan-compatible"]
    AniList["AniList GraphQL"]
    TVMaze["TV Maze shows"]
    FMDB["Free Movie DB"]
    FreeAPI["FreeAPI.pro movie search"]
    Wiki["Wikipedia + Wikidata enrich"]
  end

  UI -->|"anime search"| Jikan
  UI -->|"anime fallback"| Tenrai
  UI -->|"anime last resort"| AniList
  UI -->|"tv search / enrich"| TVMaze
  UI -->|"movie search"| FMDB
  UI -->|"movie fallback"| FreeAPI
  UI -->|"movie enrich"| Wiki
  Jikan --> Schema["MediaItem schema"]
  Tenrai --> Schema
  AniList --> Schema
  TVMaze --> Schema
  FMDB --> Schema
  FreeAPI --> Schema
  Wiki --> Schema
  Schema --> UI
  Schema --> IDB
```

## System Workflow (Solution Overview)

```mermaid
sequenceDiagram
  actor User
  participant Tabs as Bottom tab bar
  participant Search as Search panel
  participant API as Catalog adapter
  participant Map as Schema mapper
  participant Store as IndexedDB
  participant Stats as D3 stats in Settings

  User->>Tabs: Open Anime / TV / Movies / Settings
  User->>Search: Type a title
  Search->>API: GET catalog search with fallbacks
  API-->>Map: Raw JSON
  Map-->>Search: MediaItem[] with capitalized anime seasons and format
  User->>Search: Choose a shelf and add
  Search->>API: Enrich metadata
  Search->>Store: Upsert WatchEntry with shelf, progress, userRating
  User->>Tabs: Open Settings to review stats
  Store-->>Stats: Counts by type, shelf, and personal ratings
```

## Component map

| Layer | Responsibility |
| --- | --- |
| `src/app` | Single static route `/` with hash tabs `#anime`, `#tv`, `#movie`, `#settings` (`#stats` opens Settings) |
| `src/components/atoms` | Buttons, badges, inputs, cover art, tab icons, skip link |
| `src/components/molecules` | Search bar, shelf dropdown, list pager, metadata row, personal rating |
| `src/components/organisms` | Header, bottom tab bar, compact rows, shelf board, search panel, episode progress, D3 charts, settings |
| `src/components/templates` | App shell and tracker shell reused by each media tab |
| `src/lib` | HTTP, adapters, schema, ratings, stats, hash views, IndexedDB + localStorage backup |
| `public` | PWA manifest, service worker, icons |
| `scripts` | Python icon generation and API probes |
| `docs/run-on-mobile.md` | Phone install and offline PWA steps |

## Data flow

1. The user opens a bottom tab. Empty hashes land on Anime. `#stats` opens Settings. The tracker shell loads that type's saved entries from IndexedDB, migrating the previous localStorage backup on first run. On land, `firstOccupiedShelf` opens the first non-empty shelf dropdown for that media type (Watching → … → Plan to Watch); Watching stays open only when the media type has no saved titles.
2. Search hits the matching catalog. Anime tries Jikan with a short timeout, then Tenrai, then AniList. Movies try Free Movie DB, then FreeAPI.pro. TV Maze stays the live TV catalog.
3. Adding a title lets the user pick Watching, Completed, On Hold, Dropped, or Plan to Watch. The default remains Plan to Watch. Enrichment writes a `WatchEntry` `{ item, shelf, addedAt, updatedAt, episodesWatched, userRating }`. Landing on Completed autofills `episodesWatched` to the known `episodeCount`.
4. Details sheets expose episode progress, a personal 1–10 rating next to MAL, TVMaze, IMDb, or AniList scores, and shelf move/remove. Hitting the last known episode while Watching or Plan to Watch moves the title to Completed. Moving onto Completed also fills remaining episodes.
5. Details capitalize anime season labels and overlay an Anime Movie or ONA badge when the catalog format is Movie or ONA.
6. Stats aggregation reads the same watchlist and D3 draws type bars, watched-title bars, and a shelf donut inside Settings.
7. Settings can switch gradient themes, review watch stats, import a public AniList anime list by username, or upload AniList GDPR / GraphQL JSON. Username import adds new anime and skips duplicates. JSON import upserts anime (overwrite shelf, progress, rating, metadata on matching ids), rejects oversized files, and refuses denylisted accounts (local constants plus optional online `anilist-denylist.json`). GDPR exports enrich `series_id` rows over the network once; GraphQL dumps with nested media work offline. Imported rows persist locally so later visits work offline.
8. The service worker caches the app shell so a phone can reopen Screen Vault offline. IndexedDB and the localStorage backup keep the saved list, ratings, stats, theme, and imported AniList titles on the device. Catalog search stays network-only, so a failed lookup never replaces the saved vault. Live catalog search and a first AniList import still need the network. Settings can download or restore a vault backup. The four icon tabs stay fixed at the bottom of the viewport.
9. Search and saved shelves use compact rows of cover art, title, and episode count. Details opens a centered modal with cover, title, episodes, studio, rating, and add or vault controls on phones and desktop. Search results also expose Details. Search typing stays inside `SearchPanel`; adds appear before catalog enrichment; vault persistence is debounced; D3 stats load behind `React.lazy` inside Settings.
10. Each media tab lists the five shelves as collapsible dropdowns. Open shelves paginate. Users pick 5, 10, 25, or 50 entries per page. The pager appears once at the bottom of a shelf that has titles. Page size and open dropdowns persist in `screenvault.view.v1`, separate from the vault key.
11. Motion uses transform and opacity for card lift, press scale, list enter, toast slide, tab fades, and search skeletons. `prefers-reduced-motion` turns those effects off. Main content pads above the tab bar, and toasts ignore pointer events so they do not block Add.

## Hosting

Static export (`output: "export"`) lands in `out/`. Rebuild that folder after app or service-worker changes, then publish it. GitHub Pages can serve a subfolder because PWA files use `./` and production assets use a relative `assetPrefix`. `.github/workflows/pages.yml` builds and deploys `out/` when the repo is on GitHub Pages. The public source repo is `https://github.com/Jamieatucker/Screen-Vault`. Cloudflare remains the production option in the consultancy blueprint; this prototype targets GitHub Pages. Phone install steps live in `docs/run-on-mobile.md`.

## Current workflow

v1.6 keeps search, shelf CRUD, PWA install/offline shell, tests, and docs. The product name is Screen Vault. Users switch Anime, TV, Movies, and Settings from a persistent iOS-style bottom tab bar. Anime uses katakana ア and Movies a clapperboard. Watch stats live in Settings. Details open as a centered viewport-safe modal. Users can choose a shelf on add, keep personal ratings beside catalog scores, switch animated gradient themes, import a public AniList anime list by username or JSON upsert, scan compact rows, expand MyAniList-style shelf dropdowns, and page long open shelves from a single bottom pager. The app logo is a transparent opened chest with a screen-play mark inside, shared by the PWA icons and the in-app header. Saved list data stays on the phone even when the device is offline. Failed catalog search leaves that list intact. Settings can download a vault backup. The production `out/` folder is rebuilt before Pages deploy. Icon tests check the committed PNG files so GitHub Actions can run without the local generator script. Consultancy and client-handoff files stay local and are omitted from the public GitHub repo. Cloud sync and auth stay in the Phase 2 backlog.
