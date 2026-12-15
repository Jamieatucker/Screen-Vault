# Screen Vault Architecture

## Architecture Diagram (Conceptual)

```mermaid
flowchart TB
  subgraph Device["Browser / installed PWA"]
    UI["Next.js App Router UI"]
    Stats["D3 watch stats"]
    IDB["IndexedDB vault store"]
    LS["localStorage screenvault.v1 backup"]
    SW["sw.js cache + offline shell"]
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
  participant Tab as Media tab UI
  participant Search as Search panel
  participant API as Catalog adapter
  participant Map as Schema mapper
  participant Store as IndexedDB
  participant Stats as D3 stats

  User->>Tab: Open Anime / TV / Movies
  User->>Search: Type a title
  Search->>API: GET catalog search with fallbacks
  API-->>Map: Raw JSON
  Map-->>Search: MediaItem[] with capitalized anime seasons and format
  User->>Search: Choose a shelf and add
  Search->>API: Enrich metadata
  Search->>Store: Upsert WatchEntry with shelf, progress, userRating
  User->>Tab: Track episodes, rate, move shelf, or remove
  Tab->>Store: Update / delete
  Store-->>Tab: Filtered shelf list
  Store-->>Stats: Counts by type, shelf, and personal ratings
```

## Component map

| Layer | Responsibility |
| --- | --- |
| `src/app` | Single static route `/` with hash tabs `#anime`, `#tv`, `#movie`, `#stats`, `#settings` |
| `src/components/atoms` | Buttons, badges, inputs, cover art |
| `src/components/molecules` | Search bar, shelf nav, metadata row, personal rating |
| `src/components/organisms` | Header, tabs, cards, grids, search panel, episode progress, D3 charts |
| `src/components/templates` | Tracker shell reused by each media route |
| `src/lib` | HTTP, adapters, schema, ratings, stats, IndexedDB + localStorage backup |
| `public` | PWA manifest, service worker, icons |
| `scripts` | Python icon generation and API probes |
| `docs/run-on-mobile.md` | Phone install and offline PWA steps |

## Data flow

1. The user opens a media hash tab. The tracker shell loads that type's saved entries from IndexedDB, migrating the previous localStorage backup on first run. On land, `firstOccupiedShelf` selects the first non-empty shelf for that media type (Watching → … → Plan to Watch); Watching stays selected only when the media type has no saved titles.
2. Search hits the matching catalog. Anime tries Jikan with a short timeout, then Tenrai, then AniList. Movies try Free Movie DB, then FreeAPI.pro. TV Maze stays the live TV catalog.
3. Adding a title lets the user pick Watching, Completed, On Hold, Dropped, or Plan to Watch. The default remains Plan to Watch. Enrichment writes a `WatchEntry` `{ item, shelf, addedAt, updatedAt, episodesWatched, userRating }`. Landing on Completed autofills `episodesWatched` to the known `episodeCount`.
4. Saved cards expose episode progress, a personal 1–10 rating next to MAL, TVMaze, IMDb, or AniList scores, and shelf move/remove. Hitting the last known episode while Watching or Plan to Watch moves the title to Completed. Moving onto Completed also fills remaining episodes.
5. Anime cards capitalize season labels and overlay an Anime Movie or ONA badge when the catalog format is Movie or ONA.
6. Stats aggregation reads the same watchlist and D3 draws type bars, watched-title bars, and a shelf donut.
7. Settings can switch gradient themes, import a public AniList anime list by username, or upload AniList GDPR / GraphQL JSON. Username import adds new anime and skips duplicates. JSON import upserts anime (overwrite shelf, progress, rating, metadata on matching ids), rejects oversized files, and refuses denylisted accounts (local constants plus optional online `anilist-denylist.json`). GDPR exports enrich `series_id` rows over the network once; GraphQL dumps with nested media work offline. Imported rows persist locally so later visits work offline.
8. The service worker caches the app shell so a phone can reopen Screen Vault offline. IndexedDB and the localStorage backup keep the saved list, ratings, stats, theme, and imported AniList titles on the device. Catalog search stays network-only, so a failed lookup never replaces the saved vault. Live catalog search and a first AniList import still need the network. Settings can download or restore a vault backup. Header Stats and Settings stay in the top bar so the media tabs keep their three-column layout.
9. Search and saved shelves default to compact rows of cover art, title, and episode count. Users can switch either list to cards. Details opens a modal with cover, title, episodes, studio, rating, and add or vault controls. Card shelves and search results also expose Details. Search typing stays inside `SearchPanel`; adds appear before catalog enrichment; vault persistence is debounced; D3 stats load behind `React.lazy`.
10. Saved shelves paginate. Users pick 5, 10, 25, or 50 entries per page. Page size and layout persist in `screenvault.view.v1`.
11. Motion uses transform and opacity for card lift, press scale, list enter, toast slide, and search skeletons. `prefers-reduced-motion` turns those effects off. Sticky media tabs and scroll padding keep controls clear of the header, and toasts ignore pointer events so they do not block Add. The tab bar uses negative main padding so the Anime, TV Shows, and Movies row spans the content column on phones, with no background fill on that section.

## Hosting

Static export (`output: "export"`) lands in `out/`. Rebuild that folder after app or service-worker changes, then publish it. GitHub Pages can serve a subfolder because PWA files use `./` and production assets use a relative `assetPrefix`. `.github/workflows/pages.yml` builds and deploys `out/` when the repo is on GitHub Pages. The public source repo is `https://github.com/Jamieatucker/Screen-Vault`. Cloudflare remains the production option in the consultancy blueprint; this prototype targets GitHub Pages. Phone install steps live in `docs/run-on-mobile.md`.

## Current workflow

v1.4 keeps search, shelf CRUD, PWA install/offline shell, tests, and docs. The product name is Screen Vault. Users can choose a shelf on add, keep personal ratings beside catalog scores, review D3 watch stats, switch animated gradient themes, import a public AniList anime list by username or JSON upsert, open an AniList-style details modal, scan compact search rows, and page long shelves. Media tabs stay sticky with an even content-column shadow and no section background. On phones, Cards/Compact, shelf chips, and pager controls sit in the center so people can scroll and type. The app logo is a TV inside an opened chest. Saved list data stays on the phone even when the device is offline. Failed catalog search leaves that list intact. Settings can download a vault backup. The white theme Settings button keeps a white label on the dark accent gradient. The production `out/` folder is rebuilt before Pages deploy. Icon tests check the committed PNG files so GitHub Actions can run without the local generator script. Consultancy and client-handoff files stay local and are omitted from the public GitHub repo. Cloud sync and auth stay in the Phase 2 backlog.
