# iOS bottom tab bar

Created: 2026-12-31

## What it does

Screen Vault now behaves like an iOS app. A persistent bottom bar holds four icon tabs: Anime (Hiragino katakana ア), TV (screen), Movies (closed clapperboard), and Settings (gear). Choosing a tab opens that section as the scrollable main view. The large header title follows the active tab. Old `#stats` links open Settings.

## How it was implemented

`BottomTabBar` is a fixed `nav` with safe-area padding. `ScreenVaultApp` maps hashes through `viewFromHash` and renders `TrackerShell` or `SettingsPanel`. Media tabs and header Stats/Settings buttons were removed so the four destinations stay in one thumb-friendly row. Icons are decorative SVGs; each button has an accessible name and a screen-reader label. Main content pads above the bar so the last shelf row is not covered.

## How to edit it

- Change tab order or labels in `src/lib/app-view.ts`.
- Swap icon paths in `src/components/atoms/TabIcon.tsx`.
- Adjust bar height, blur, or safe-area padding in `.vault-tabbar` and `.vault-main` in `src/app/globals.css`.
- Keep four tabs. Extra destinations belong inside Settings.
