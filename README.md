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
- Installable on iPhone via Safari Add to Home Screen

All hive records stay in the browser `localStorage` on the device. This public repo does not store personal contact details.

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
