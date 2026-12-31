# Run Screen Vault on a phone

Screen Vault is a Progressive Web App. After it is hosted, a phone can open it in the browser and install it to the Home Screen. The installed copy uses a standalone window, keeps the saved list on the device, and can reopen the cached app shell while offline.

## What you need

- A current Safari, Chrome, Edge, or Firefox on iPhone or Android
- The Screen Vault site on `https://` (GitHub Pages or Cloudflare Pages), or a local preview reachable from the same Wi-Fi
- Network access for catalog search. Saved shelves, ratings, and stats stay available after the first load.

Service workers and Add to Home Screen need HTTPS on a real phone. `http://localhost` works on the computer that is running the dev server, but a phone on Wi-Fi needs the computer’s LAN address and a secure context. Prefer a hosted `https://` URL for phone installs.

## Host the PWA

1. On the computer, run `npm install` and `npm run build`. Rebuild `out/` after app or service-worker changes so the phone receives the current shell cache.
2. Upload the `out/` folder to GitHub Pages or Cloudflare Pages. If GitHub Pages is enabled for this repo, `.github/workflows/pages.yml` can publish `out/` after a push to `main`.
3. Keep `manifest.json`, `sw.js`, `icon-192.png`, and `icon-512.png` in the site root. Those files use `./` paths so a GitHub Pages subfolder still works.
4. Open the published URL on the phone. Confirm the bottom tabs load Anime, TV, Movies, and Settings.

## Preview from this computer

For a production-like check:

```bash
npm install
npm run build
npm run preview
```

`npm run preview` serves `out/` on the computer. On that same machine, open the preview URL. For a phone on the same Wi-Fi, find the computer’s LAN IP (for example `192.168.1.20`) and open `http://<LAN-IP>:3000` only if the preview server listens on all interfaces. Chrome’s install prompt still prefers HTTPS, so use this path for layout checks and use the hosted site for a full PWA install.

For day-to-day coding:

```bash
npm run dev
```

Then open the printed local URL. The service worker is registered from `public/sw.js` in the running app.

## Install on iPhone or iPad

1. Open the Screen Vault URL in Safari.
2. Tap the Share button.
3. Tap **Add to Home Screen**.
4. Confirm the name Screen Vault and tap **Add**.
5. Launch Screen Vault from the Home Screen icon. It should open without the Safari toolbar (`display: standalone` in the manifest).

iOS does not show the same install banner as Chrome. Add to Home Screen is the install path.

## Install on Android

1. Open the Screen Vault URL in Chrome.
2. Tap the menu (three dots).
3. Tap **Install app** or **Add to Home screen**.
4. Confirm the prompt.
5. Open Screen Vault from the Home Screen or app drawer.

If Chrome does not offer install, the page is usually not HTTPS, the manifest failed to load, or the service worker did not register. Reload once on Wi-Fi, then try the menu again.

## Use it offline

The first successful visit caches the app shell (`index.html`, manifest, and icons). After that:

- Opening the installed app still shows the tracker UI.
- Saved titles, shelves, personal ratings, stats, theme choice, and imported AniList entries remain on the device in IndexedDB, with a localStorage backup.
- Catalog search for new titles and a first AniList import need the network. After import, the saved anime list remains viewable offline.
- The app asks the phone to keep this data from being cleared automatically, and retries that request after the first tap.
- Catalog search stays on the network. A failed or offline search leaves the saved list unchanged.
- Clearing site data still deletes the on-device list. Settings can download a vault backup and restore it later.

Clearing site data, or removing the installed app and its website data, deletes the list.

## Check that mobile layout works

- The four icon tabs stay pinned to the bottom of the screen.
- Shelf chips wrap without a horizontal page scroll.
- Search cards let you pick a list before adding a title.
- Saved cards show episode progress, Move to, personal rating, and Remove without overflowing a phone-width screen.
- The last shelf row stays above the tab bar and home indicator.
- Stats charts in Settings resize with the screen and keep the count labels readable.

## Troubleshooting

| Symptom | What to try |
| --- | --- |
| Install button missing | Use HTTPS, reload, confirm `manifest.json` loads from the site root. |
| iPhone opens Safari chrome | Launch from the Home Screen icon, not a bookmark in a Safari tab. |
| Blank page in a subfolder | Keep relative `./` asset and PWA paths. Do not rename `sw.js`. |
| Search fails, list still shows | Catalogs can be down. Saved titles are local. Retry later. |
| Old version after deploy | Close the installed app, reopen, or clear site data and add it again. |
| Stats look empty | Stats count titles already saved on this phone. Add a title first. |

Screen Vault does not create accounts. Each phone keeps its own list.
