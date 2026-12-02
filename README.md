# Godavari Basin Pollution & Industrial Atlas

A geospatial register of industrial point sources across the Godavari River
catchment — 1,465 km, 7 states, 312,812 km² — plotted against the hydrological
systems that receive their discharge.

Built for the National River Conservation Directorate (NRCD), Ministry of Jal
Shakti, in collaboration with CSIR-NEERI and IIT Hyderabad.

## Stack

React 18 · Vite 5 · Tailwind CSS 3 · React Router 6 · Leaflet 1.9 (+ markercluster)
· Recharts · jsPDF · framer-motion

## Running it

Requires Node.js 18 or newer.

```bash
npm install
npm run dev      # http://localhost:5174
```

The dev server port is pinned to **5174** with `strictPort` in `vite.config.js`;
if the port is occupied Vite will fail rather than silently pick another one.

```bash
npm run build    # production bundle into dist/
npm run preview  # serve the built bundle locally
npm run lint     # eslint, zero-warning policy
```

## Deployment

`npm run build` emits a fully static `dist/` — no server-side runtime is needed.
Serve it from any static host (GitHub Pages, Netlify, S3, nginx).

Two things to get right:

1. **SPA routing.** Client-side routes (`/map`, `/factories`, `/factory/:id`, …)
   must all fall back to `index.html`, or a page refresh on a deep link 404s.
   `nginx.conf` in this directory does that with `try_files`.
2. **Large JSON assets.** `public/data/` ships roughly 33 MB of facility data.
   Serve it with gzip or brotli enabled — uncompressed, the first load is slow
   on anything but a fast connection. `nginx.conf` enables gzip for
   `application/json`.
3. **Caution: `nginx.conf` caches `.json` as `immutable` for one year.** Vite
   hashes its own build output, so that is correct for `assets/`, but the files
   under `public/data/` keep stable names. A returning visitor will keep the old
   facility data until the cache expires. If you update the dataset, either
   version the filenames or narrow that `location` block to `assets/`.

## Type and colour

Two files define the design system, and components should not bypass either:

| Concern | Source of truth | Notes |
|---|---|---|
| Colour | `src/theme/palette.js` | Imported by `tailwind.config.js`; mirrored as CSS custom properties in `index.css`. No component carries a hex literal. |
| Type | `theme.fontSize` in `tailwind.config.js` | Replaces Tailwind's defaults, so `text-xs`/`text-sm`/etc. do not exist. Eight steps, 12px floor. |
| Font stacks (JS) | `src/theme/fonts.js` | For charts and inline SVG, which set `fontFamily` in JavaScript and cannot use a class. |

Interface rules worth keeping to:

- **Labels are sentence case** in the interface font. Not uppercase, not
  monospace, not tracked out.
- **Monospace is for values you compare character by character** — coordinates,
  registry IDs, row numbers, measurements. Never for labels.
- **The CPCB register owns saturated colour.** Chrome stays achromatic or accent,
  so the only strong colour on screen is data.
- **Icons do a job or they go.** Navigation and actions, not decoration beside a
  figure that already has a label.

Scale: `tick` 12 · `dense` 13 · `body` 15 · `lead` 18 · `sub` 22 · `sect` 28 ·
`title` 38 · `hero` 52. Page titles come from `.page-heading h1`, which uses a
responsive clamp rather than a fixed step.

## Layout

```
src/
  data/
    industryStore.js   ← single shared fetch of the facility dataset
    datasetStats.js    ← static totals, so headers don't trigger the big fetch
    dams · ghats · stps · pollution · pollution_stats · overview
  hooks/
    useFactoryFilter.js  ← debounced search + state/category filtering
  pages/               ← one per route, all lazy-loaded
  components/
    map/               ← MainMap (Leaflet), sidebar, legend, info panel
    overview · factories · pollution · shared · layout · chat
  utils/               ← CSV export, PDF report generation
  services/
    offlineAssistantService.js  ← local keyword lookup, NOT an LLM
public/data/
  industries/          ← per-state facility JSON
  geo/                 ← rivers, sub-basins, districts (fetched on layer toggle)
                         plus river_network.json — 2,618 watercourses
  pollution_stretch.geojson  ← NWMP monitoring stations
```

### How the data loads

`src/data/industryStore.js` is the single source of truth. It fetches the
per-state JSON files once, concatenated, and every consumer — map, registry,
report builder, facility detail, assistant — awaits the *same promise*. Dropping
records with no valid coordinates leaves ~82,400 renderable facilities.

Components that only need headline numbers read `src/data/datasetStats.js`
instead, so rendering the hero or footer doesn't pull 33 MB. **If the JSON under
`public/data/industries/` changes, recompute the constants in that file.**

Points sharing a coordinate to three decimals are nudged apart so dense clusters
split on zoom instead of stacking into one unreadable marker.

## Regenerating the river network layer

`public/data/geo/river_network.json` is derived, not hand-maintained. The source
is an India-WRIS export (`Rivers_within_subbasin.geojson`, ~79 MB, 2,618
watercourses, 1.54 M vertices) whose coordinates are **EPSG:7755 — WGS 84 /
India NSF LCC** in metres, not lat/lng.

```bash
node scripts/build-river-network.mjs <source.geojson> 0.0005 --write
```

That reprojects to WGS84, simplifies with Ramer–Douglas–Peucker at the given
tolerance in degrees, rounds to 4 decimals and keeps only the properties the map
uses. At 0.0005° (~56 m) it removes 89.7% of vertices for a 3.1 MB file, 877 KB
over the wire. Drop `--write` to compare tolerances without emitting anything.

The layer is off by default and fetched only when toggled on, and it draws
through a Leaflet canvas renderer — the default SVG renderer makes a DOM node
per feature and pans at a crawl at this density.

## Known gaps

- **`new_industries_delta.json` is misleadingly named.** It is not a delta of
  anything: it is the sole source for all 4,032 Chhattisgarh records and 11,117
  of the 11,248 Andhra Pradesh records. Nothing in the filename or in
  `industryStore.js` says so. Renaming it would make the data lineage legible.
- **`utils/riskScore.js`** reads `factory.pol` / `factory.gov`, fields the loaded
  records don't carry, so every facility scores 20. It is not wired into any view.
- **`ComparePage`** fetches `/data/all_industries_master.json` (2.7 MB) directly
  rather than going through `industryStore`.
- **The chat assistant is not an LLM.** `offlineAssistantService.js` is a keyword
  matcher over the loaded dataset and answers a fixed set of question shapes.
- **Pollution figures are hand-entered constants.** `pollution.js`,
  `pollution_stats.js`, `RankingList` and `PulseTicker` are not derived from the
  source spreadsheets.
- `.attic/` holds files removed as unreferenced — see `.attic/README.md`.

## Data sources

| Layer | Source |
|---|---|
| Facility register | CPCB and State Pollution Control Boards, 2022–2023 (compiled May 2026) |
| Basin and river geometry | India-WRIS / CWC, processed in QGIS |
| Water quality | NWMP — 10 sampling stations (pH, BOD, COD, DO) |
| Regulatory context | MoEF&CC / Parivesh, NGT orders |

Records without a verifiable public trace are marked **"To be verified"** rather
than filled in.
