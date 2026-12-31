# Screen Vault Technical Spec

## Stack

| Area | Choice |
| --- | --- |
| UI | React 19, Next.js App Router, TypeScript strict |
| Styling | Tailwind CSS with Lions tokens, shadcn-style `cn` / CVA primitives, Motion for tab fades |
| Charts | D3 v7 for stats bars and shelf donut |
| Persistence | IndexedDB vault store with `localStorage` backup key `screenvault.v1` |
| Catalogs | Jikan `https://api.jikan.moe/v4`, Tenrai `https://api.tenrai.org/v1`, AniList GraphQL, TV Maze `https://api.tvmaze.com`, FM-DB `https://imdb.iamidiotareyoutoo.com`, FreeAPI `https://freeapi.pro/api/msearch` |
| PWA | Web manifest + service worker |
| Scripts | Python 3 for icons and API probes |
| Tests | Vitest in `tests/` |
| Hosting | Static export for GitHub Pages |

## Setup

```bash
npm install
python3 scripts/generate_pwa_icons.py
npm run dev
npm test
npm run build
```

Node 22 is available in this environment. Python 3.8+ is enough for the scripts. Phone install notes: `docs/run-on-mobile.md`.

## Key decisions

1. **Next.js over a Vite SPA.** The user brief and consultancy master prompt both require Next.js. Gemini and Lovable prompts default to Vite/CDN SPAs; those stacks are rejected for this product.
2. **Client-side catalogs.** Specified APIs stay first. Jikan public service was discontinued on 2026-10-01, so anime search fails over to Tenrai (Jikan v4 schema, CORS `*`) and then AniList. Free Movie DB `/search` currently returns `SERVER_FAILURE_25` with no CORS on the error, so movie search fails over to FreeAPI.pro. GitHub Pages still needs no server.
3. **Uniform `MediaItem`.** UI and storage never read raw catalog fields. Anime mappers store a normalized `format` (`TV`, `Movie`, `ONA`, …) and a capitalized `season`.
4. **Static export.** `next.config.ts` sets `output: "export"`, `trailingSlash: true`, unoptimized images, and production `assetPrefix: "."`.
5. **TV Maze crew.** Show-level crew often lists Creator rather than Director. Mapper prefers Director, then Creator.
6. **Movie details.** Search returns title, year, poster, IMDb id. FM-DB detail `GET /search?tt=` fills director, rating, and studio when healthy. If FM-DB is down, Wikipedia infobox wikitext fills director, studio, and runtime, and Wikidata P444 supplies the IMDb `/10` rating.
7. **Fetch hardening.** Catalog GETs send `Accept` only, abort on timeout, retry 429/5xx, and classify timeout vs browser network/CORS failures.
8. **Episode progress.** `WatchEntry.episodesWatched` is clamped to `episodeCount` when that count is known. Adding or moving a title to Completed sets watched episodes to the known total via `progressForShelf` (no change when the catalog has no episode count).
9. **Personal ratings.** `WatchEntry.userRating` is `null` or a 1–10 score on 0.5 steps. Catalog scores stay on `MediaItem.rating`.
10. **Shelf on add.** Search Add uses Plan to Watch. Details still expose the five shelves. `upsertEntry` still defaults to Plan to Watch when the caller omits a shelf.
10a. **Shelf on land.** `firstOccupiedShelf` (`src/lib/shelf-preference.ts`) returns the first occupied shelf for the open media type. After view prefs load, `TrackerShell` restores saved dropdowns for that media type, or opens the first occupied shelf on a first visit. Manual dropdown toggles persist in `screenvault.view.v1` and are not overridden by later vault mutations.
11. **Stats.** `summarizeWatchStats` is a pure function. D3 reads those counts in client components.
12. **No `any`.** Unknown JSON is narrowed with type guards.
13. **Relative PWA paths.** Manifest, service worker, and layout links use `./`.
14. **Themes.** CSS variables drive animated gradients for red, yellow, green, black, blue, white, purple, and pink.
15. **AniList import.** Public `MediaListCollection` queries map AniList statuses onto the five shelves and persist the result locally (add/skip). Settings also accepts AniList GDPR downloads (`user` + `lists`) or GraphQL JSON: size-capped parse, local + optional remote denylist, GDPR `series_id` enrichment via batched AniList media queries, then `upsertImportedEntries`. GraphQL dumps with nested media work offline; GDPR needs the network once for titles/covers.
16. **Compact search and shelves.** Search and saved shelves always use compact rows of cover art, title, and `episodeCountLabel`. Search Add uses Plan to Watch. Details opens `MediaDetailsModal`. The Cards/Compact toggle is removed.
17. **Pagination.** `paginate` slices an open shelf. Page sizes are 5, 10, 25, and 50. Prefs live in `screenvault.view.v1` with open dropdowns per media type. That key is separate from the vault key `screenvault.v1`. The pager renders once at the bottom and only when the shelf has titles. The page label is centered in a three-column grid.
18. **Motion.** CSS animations use transform and opacity. Compact rows set `content-visibility: auto`. Reduced motion disables animation and transition. Tab changes fade with Motion. Toasts use `pointer-events: none`.
19. **Tab chrome.** `.vault-tabbar` is a fixed bottom bar with four icon tabs, safe-area padding, and blur. Anime uses katakana ア, TV a screen, Movies a clapperboard, and Settings a gear. `.vault-main` pads content above the bar so the last row stays visible. `100vw` is unused.
20. **Shelf dropdowns.** Each media tab lists the five shelves as MyAniList-style accordions. Landing restores saved open sections or opens the first occupied shelf. Closing a section hides its entries.
21. **Offline list.** Saved shelves stay on the device. Search and a first AniList import show a network-needed message while offline. The PWA shell cache is `screenvault-shell-v21` (no cached `sw.js`; updates prompt “New version — Refresh”). Accent-filled controls use `--theme-on-accent`, so the active tab icon stays readable on the accent fill. Catalog search stays network-only and never writes the vault.
22. **Vault safety.** Empty writes cannot replace a populated vault unless the user deleted the last title or restored a backup. Catalog fetches stay network-only. Settings can download or restore `screen-vault-backup.json`. GitHub Pages deploys `out/` from `.github/workflows/pages.yml`.
23. **Responsiveness.** Search query state lives in `SearchPanel`. Stale search results stay visible while a debounced fetch runs. Adds land on the shelf before enrichment. Vault writes debounce (~280ms) and pass `knownExisting` so progress taps skip a full IDB reparse. Stats charts lazy-load. Closed shelf dropdowns skip pagination. Gradients are static; motion uses transform/opacity. Viewport uses `dvh` + `viewport-fit=cover` with safe-area padding and `touch-action: manipulation`.

## Design patterns

- Adapter + mapper per catalog.
- Atomic Design folders.
- Custom hooks: `useWatchlist`, `useMediaSearch`, `useServiceWorker`.
- Result type `{ ok: true, data } | { ok: false, error }` for network calls.
- Persistence facade: IndexedDB primary, localStorage backup and migration. `useWatchlist` requests `navigator.storage.persist()`, retries after the first tap, skips flush until the vault has loaded, and refuses an empty write over a populated vault unless the user cleared or restored it.
- Pure helpers for seasons, anime format badges, ratings, and stats.

## Constraints

- Jikan public API is discontinued. The adapter still tries it with a 3.5s timeout, then uses Tenrai (about 4 req/s, 120/min).
- TV Maze allows at least 20 calls per 10 seconds. Enrichment is sequential per add, not for every search row.
- FM-DB can return `ok: false` (`SERVER_FAILURE_25` / error 103) without `Access-Control-Allow-Origin`. Movie search then uses FreeAPI.pro. Saved movies stay on device.
- GitHub Pages has no Node server. Dynamic Next.js features are unused.
- Rotten Tomatoes has no free public API in this brief.
- Legacy stored items may omit `format` and `userRating`. Schema parse fills `null`.
- `.gitignore` keeps `.clinerules`, `.cursor`, `.cursor/rules`, `config`, `.next`, `node_modules`, `out`, `resources`, `scripts/generate_pwa_icons.py`, `tasks`, `docs/MasterPrompt_WebsiteConsultancy.pdf`, `docs/client-handoff.md`, and `specific_rule_files/` off the GitHub repo. GitHub Actions tests check the committed `public/icon-192.png` and `public/icon-512.png` files. The local icon test still reads `scripts/generate_pwa_icons.py` when that generator is present.
- The service worker serves the cached `index.html` only for navigation requests. Catalog hosts stay network-only, with no cached catalog fallback. Missing asset fetches fail instead of receiving HTML.
- Production hosting rebuilds `out/` with `npm run build`. GitHub Pages uses `.github/workflows/pages.yml` to publish that folder.

## Gemini vs Lovable route

| Source | Useful | Not used |
| --- | --- | --- |
| Gemini prompt | Mobile-first Tailwind, complete SPA, strict imports, hook-loop avoidance | Vite/CDN-only stack, XML dump, HashRouter, no CSS files |
| Lovable prompt | Design tokens, small components, SEO, viewport, verify in preview, shadcn-style tokens | Vite lock-in, no Next.js/Python, discussion-first delay |
| Master prompt PDF | Next.js, Tailwind, Atomic Design, WCAG, GitHub Pages, handoff docs | Supabase/Postgres for a static v1 tracker |

Chosen route: Next.js static PWA, Lovable-quality tokens and shadcn-style primitives, Gemini mobile-first completeness, master-prompt accessibility and hosting.

## Colors

Default blue palette:
- Honolulu blue `#0076B6`
- Silver `#B0B7BC`
- Black `#000000`
- White `#FFFFFF`
- Deep navy `#041E2E` for page background so silver text stays readable

Settings can switch to red, yellow, green, black, blue, white, purple, or pink animated gradients. Tailwind lion utilities read the live CSS variables, and `src/app/theme-overrides.css` keeps those utilities on the active palette.

PWA icons and the in-app header share a transparent opened chest with a screen-play mark inside. Rebuild them with `python3 scripts/generate_pwa_icons.py`.
