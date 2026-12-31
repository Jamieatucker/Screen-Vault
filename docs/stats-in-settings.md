# Stats in Settings

Created: 2026-12-31

## What it does

Watch stats no longer sit under Anime, TV, or Movies. The D3 charts, shelf mix, and personal-rating average now live in the Settings tab, next to theme, AniList import, and vault backup. Media tabs stay focused on search and shelves.

## How it was implemented

`TrackerShell` no longer lazy-loads `StatsSection`. `SettingsPanel` lazy-loads that same section so D3 stays off the first media-tab path. `#stats` still works: `viewFromHash` maps it to Settings. Stats math remains in `src/lib/stats.ts`.

## How to edit it

- Change chart copy or layout in `src/components/organisms/StatsSection.tsx`.
- Change counts in `src/lib/stats.ts`.
- Keep stats inside `SettingsPanel` so the bottom tab bar stays at four items.
