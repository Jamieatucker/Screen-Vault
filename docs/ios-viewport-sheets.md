# Viewport-safe details modal

Created: 2026-12-31

## What it does

Details open as a centered panel on phones and desktop. The panel, tab bar, toasts, and update banner all respect the home-indicator safe area so controls stay visible.

## How it was implemented

`.media-details-dialog` centers the panel with flex alignment and safe-area padding. The panel keeps rounded corners on every side and a max width of 32rem. Close, Escape, and backdrop click dismiss it. `.vault-main` pads above the tab bar. Toasts and the service-worker refresh banner sit above that bar. `min-h-dvh`, `viewport-fit=cover`, and 16px inputs keep the installed PWA from clipping or zooming.

## How to edit it

- Change modal padding or max height in `src/app/globals.css`.
- Keep Close, Escape, and backdrop click as dismiss paths.
- After CSS or shell changes, bump the service worker cache name in `public/sw.js`.
