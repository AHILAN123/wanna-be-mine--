# wanna-be-mine--
A short repo, love-story based... 🌼

A hand-illustrated, amaltas-themed storybook page: a golden garland, a live
"together since" counter, a map of our places, a jar of reasons, and open-when letters.

## Edit everything in one file
All text, dates, places, reasons, letters and photo paths live in **`src/content.json`**.
Search it for `TODO` to see what's left to fill in.

- Dates use IST, e.g. `2024-02-14T19:30:00+05:30`
- Photo paths are relative to `public/`, e.g. `photos/hero/us.jpg` → `public/photos/hero/us.jpg`

## Photos
Drop photos into these folders (each has a README.txt listing the expected filenames):

| folder | files |
| --- | --- |
| `public/photos/hero/` | `us.jpg` |
| `public/photos/places/` | `first-date.jpg`, `place-2.jpg`, `place-3.jpg` … |
| `public/photos/misc/` | optional extras |

Missing photos show a hand-drawn "photo coming soon ♡" placeholder.

## Adding places to the map
1. Open the site with `?pinmode=1` at the end of the URL.
2. Click a spot on the map and press **copy**: it copies `"lat": …, "lng": …`.
3. Paste it into a new entry in `places.items` in `src/content.json`.

## Run locally
```bash
npm install
npm run dev
```

## Deploy
Every push to `main` builds and deploys to GitHub Pages via `.github/workflows/deploy.yml`
(Settings → Pages → Source: **GitHub Actions**).
