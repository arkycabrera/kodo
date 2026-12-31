# KODO

Live: https://arkycabrera.github.io/kodo/

A small home-screen web app for tracking car maintenance, fuel and paperwork reminders.

- Works offline after the first visit.
- All data is stored on the phone only (browser storage). Nothing is sent anywhere.
- Back up from **My Car → Back up now** and restore with **Import file**.

## Install on iPhone
1. Open the site in Safari.
2. Tap **Share → Add to Home Screen**.
3. Open **KODO** from the Home Screen and import your backup there
   (Safari and the Home Screen app keep separate data).

## Publish with GitHub Pages
Upload `index.html`, `manifest.webmanifest`, `sw.js` and the `icons` folder to a repository,
then go to **Settings → Pages**, set the source to the `main` branch, root folder.

When you change the app, bump `CACHE` in `sw.js` (for example `kodo-v2`) so phones pick up the new version.
