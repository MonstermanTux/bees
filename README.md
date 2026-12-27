# Pimpama Flow Hive

Phone-first, offline-capable hive log and Varroa field guide for home beekeeping in Pimpama, SE QLD.

Live site (after GitHub Pages is enabled and `main` is deployed):

https://monstermantux.github.io/bees/

## What it does

- Multi-hive cards with Flow Super toggle, mite counts, and treatment dates
- Field logs for inspection, mite check, treatment, and harvest
- Pimpama SE QLD Varroa field guide built from verified Australian / QLD sources
- Due-date tasks for mite checks, strip removal, and harvest-safe dates
- Local-only storage with JSON / CSV export and JSON import
- Optional offline-first GitHub Cloud Sync to the private `MonstermanTux/bees-data` repo
- Installable on iPhone via Safari Add to Home Screen

All hive records stay in the browser `localStorage` on the device. Field edits never wait on the network. This public repo does not store personal contact details or GitHub tokens.

## Cloud Sync (GitHub)

In the app, open **Settings → Cloud Sync (GitHub)**:

1. Create a fine-grained PAT scoped only to `MonstermanTux/bees-data` with **Contents: Read and write**.
2. Paste the token. It is stored only in that phone’s `localStorage` and sent only to `https://api.github.com`.
3. Leave **Auto-sync** on. The app syncs on launch, when the browser comes back online, and about 3 seconds after local edits.

Conflict handling merges hives, logs, tasks, and deletions by record `id`, keeping the newest `updatedAt`.

## OFFICE Windows pull

See [`scripts/office-sync/README.md`](scripts/office-sync/README.md) for the DPAPI token setup, Dropbox target folder, and Task Scheduler one-liner.

## Develop

```bash
npm install
python3 scripts/make-icons.py
npm run build
npm run preview
```

Open http://127.0.0.1:4173/bees/

## Deploy

Pushes to `main` run `.github/workflows/pages.yml` and publish `dist/` to GitHub Pages under the `/bees/` path.

In the repository settings, set Pages source to **GitHub Actions**.
