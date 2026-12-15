# Screen Vault Product Requirements

## Why this project exists

Screen Vault is a mobile-first Progressive Web App that lets a person keep one personal log of anime, TV shows, and movies they are watching, have finished, paused, dropped, or plan to watch. The first iteration is a static, installable client hosted on GitHub Pages.

## Problems it solves

- Watch history is split across MAL, TV listing sites, and movie catalogs.
- Users need a single shelf model (Watching, Completed, On Hold, Dropped, Plan to Watch) for every media group.
- Free, keyless catalogs must supply cover art and metadata without a paid backend.

## Users

A single device owner tracking personal watch progress on phone, tablet, or desktop. No account system is in v1.

## Functional requirements

1. Three media tabs: Anime, TV Shows, Movies.
2. Each tab has five subtabs in this order: Watching, Completed, On Hold, Dropped, Plan to Watch. Opening a media tab selects the first subtab that already has at least one title for that media type, so an empty-shelf message appears on land only when that media type has nothing saved (users can still open an empty subtab manually).
3. Users search free APIs and add titles to a chosen shelf. Default shelf on add is Plan to Watch. Adding or moving a title to Completed fills episode progress to the known episode total when the catalog provides one.
4. Anime cards show cover art, title, capitalized season, episode count, studio, MAL rating, and airing status. Search uses Jikan first, then Tenrai, then AniList.
5. TV cards show cover art, title, season, episode count, studio/network, director or creator, TVMaze or IMDb rating, and airing status (TV Maze).
6. Movie cards show cover art, title, release year as season, studio, director, IMDb rating, and release status. Search uses Free Movie DB first, then FreeAPI.pro, with Wikipedia/Wikidata detail fallback.
7. All remote payloads map into one `MediaItem` JSON schema before UI or storage.
8. Default color scheme is Detroit Lions Honolulu blue `#0076B6` and silver `#B0B7BC`. Settings can switch to red, yellow, green, black, blue, white, purple, or pink animated gradients.
9. Stack: React, TypeScript, Next.js, Python scripts. Tailwind for styling. D3 for stats charts.
10. Mobile viewport, installable PWA (`manifest.json`, `sw.js`, `icon-192.png`, `icon-512.png`). Relative `./` paths in `index.html`, `manifest.json`, and `sw.js` so a GitHub Pages subfolder works. Phone run steps are in `docs/run-on-mobile.md`. The UI stays responsive under typing, shelf changes, and progress taps (local search state, optimistic add, debounced vault writes, update prompt instead of silent SW takeover). An install banner covers Android `beforeinstallprompt` and iOS Share → Add to Home Screen.
11. Watch lists persist on-device in IndexedDB, with `localStorage` as backup and migration source. The phone can reopen the saved list, ratings, and stats while offline. Search, add to a chosen shelf, move shelf, episode progress, personal rating, and remove are the CRUD set. Catalog search and a first AniList import still need the network. A failed search leaves the saved vault unchanged. Settings can download or restore a vault backup if site data is cleared.
12. A stats section uses D3 charts for saved titles, titles the user watches, and shelf mix.
13. Saved titles accept a personal 1–10 rating compared with the catalog score.
14. Anime movies and ONAs show a cover badge. Standard anime series stay unmarked.
15. Header Stats and Settings stay aligned and leave the Anime / TV Shows / Movies tabs in place. On the white theme, the active Settings label stays white on the dark accent fill.
16. Settings can import a public AniList anime list by username (add new, skip existing) or by uploading an AniList GDPR download or GraphQL JSON (upsert matching anime; refuse denylisted accounts; reject oversized files). GDPR imports need the network once for titles and covers. Imported titles persist in IndexedDB and localStorage for offline viewing.
17. Search can show a compact row with cover art, title, and episode count. Cards remain available for the full add form. Details on compact shelves, card shelves, and search opens a modal with metadata and add or vault controls.
18. Anime, TV, and movie shelves paginate. Users choose 5, 10, 25, or 50 entries per page.
19. The interface uses fluid transform/opacity motion similar to a modern video site, with reduced-motion support.
20. Anime, TV Shows, and Movies tabs keep an even sticky bar that spans the content column on phones, tablets, and desktop, with a box-shadow instead of a short inset fill.
21. On phones, Cards/Compact, shelf chips, and page controls center so scrolling and typing stay the main actions.

## Non-functional requirements

- Strict TypeScript, no `any`.
- Atomic Design component layers.
- WCAG 2.0 contrast, landmarks, labels, and keyboard access.
- Unit tests covering schema, tracker, ratings, stats, seasons, anime format badges, pagination, compact view, motion styles, PWA icons, and PWA docs in `tests/`. GitHub Actions can run those tests from the public repo.
- Feature overview ≤500 words in `docs/`, Mermaid diagram in `diagrams/`.
- Memory files in `docs/` and `tasks/` stay current.

## Out of scope (v1)

Accounts, cloud sync, social sharing, paid APIs, native app stores, and Rotten Tomatoes (no free keyless RT API). TV ratings use TVMaze, then IMDb when an external id exists.

## Success criteria

A user on a phone can search each catalog in compact or card view, add a title to a chosen shelf, score it against the catalog rating, move it across the five shelves, page long lists, review D3 stats, import a public AniList list by username or JSON, switch gradient themes, reopen the PWA offline for the cached shell and saved list, and keep the media tabs in a stable layout.
