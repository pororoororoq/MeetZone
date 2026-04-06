# CLAUDE.md - MeetZone

## Project Overview

MeetZone is a web app that finds the optimal meetup area for a group of friends in Northern Virginia by computing travel-time isochrones (Mapbox API) and finding the polygon intersection (Turf.js) where everyone has a roughly equal commute.

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Map**: Mapbox GL JS via `react-map-gl/mapbox` (v8+)
- **Geospatial**: `@turf/turf` for polygon intersection, centroid, area calculations
- **Isochrone API**: Mapbox Isochrone API (GeoJSON polygons based on travel time)
- **Geocoding**: Mapbox Geocoding API (address to coordinates, biased to NOVA)
- **Styling**: Tailwind CSS v4 (via `@tailwindcss/vite` plugin)
- **State Management**: Zustand

## Commands

```bash
npm install          # Install dependencies
npm run dev          # Start dev server (Vite)
npm run build        # Type-check (tsc -b) + production build
npm run preview      # Preview production build
npx tsc --noEmit     # Type-check only
```

## Project Structure

```
src/
├── lib/                          # Pure utility modules (no React)
│   ├── types.ts                  # All shared TypeScript types, constants, color palette
│   ├── geocode.ts                # Mapbox Geocoding API wrapper
│   ├── isochrone.ts              # Mapbox Isochrone API wrapper + in-memory cache
│   └── geometry.ts               # Turf.js polygon intersection, area, centroid
├── context/
│   └── MeetZoneContext.tsx       # Zustand store (people, settings, overlap results)
├── hooks/
│   ├── useGeocoder.ts            # Address → coordinates hook
│   ├── useIsochrone.ts           # Fetches isochrones for all people (debounced 300ms)
│   └── useOverlapZone.ts         # Computes polygon intersection of all isochrones
├── components/
│   ├── Map/
│   │   ├── MapContainer.tsx      # Main Mapbox GL map + markers
│   │   ├── IsochroneLayer.tsx    # Renders a single isochrone polygon (fill + border)
│   │   └── OverlapLayer.tsx      # Renders the overlap zone (dashed border)
│   ├── PeoplePanel/
│   │   ├── PersonForm.tsx        # Add person form (name + address, geocodes on submit)
│   │   └── PeopleList.tsx        # List of added people with remove button
│   ├── Controls/
│   │   ├── TimeSlider.tsx        # Max commute time slider (5-45 min)
│   │   ├── ToleranceSlider.tsx   # Tolerance slider (±0-15 min)
│   │   └── TravelModeToggle.tsx  # Drive / bike / walk toggle
│   └── Results/
│       └── OverlapInfo.tsx       # Overlap zone stats (area, centroid) + no-overlap message
├── App.tsx                       # Main layout: sidebar + map
├── main.tsx                      # Entry point
├── index.css                     # Tailwind imports
└── vite-env.d.ts                 # Vite/env type declarations
```

## Architecture & Data Flow

1. User adds people (name + address) → `PersonForm` geocodes via `lib/geocode.ts`
2. `useIsochrone` hook watches people + settings, debounces 300ms, fetches isochrones via `lib/isochrone.ts` (cached by `{lat,lng,minutes,profile}`)
3. `useOverlapZone` hook computes intersection of all isochrone polygons via `lib/geometry.ts` (Turf.js `intersect`)
4. Map renders individual isochrones (colored per person) + overlap zone (green, dashed border)

## Key Conventions

- **Strict TypeScript** — no `any` types
- **Functional components only**, hooks for all logic
- **All API calls go through `lib/` wrappers** — never called directly from components
- **Import react-map-gl from `react-map-gl/mapbox`** (not the bare import)
- **Conventional commits**: `feat:`, `fix:`, `refactor:`, `docs:`
- **Branch naming**: `feat/isochrone-layer`, `fix/slider-debounce`

## Environment Variables

```
VITE_MAPBOX_ACCESS_TOKEN=   # Required - Mapbox public token
```

Copy `.env.example` to `.env` and add your token.

## Color System

| Person Index | Fill Color              | Border Color |
|-------------|------------------------|-------------|
| 1           | rgba(59,130,246,0.15)  | #3B82F6 (blue) |
| 2           | rgba(239,68,68,0.15)   | #EF4444 (red) |
| 3           | rgba(34,197,94,0.15)   | #22C55E (green) |
| 4           | rgba(168,85,247,0.15)  | #A855F7 (purple) |
| 5           | rgba(245,158,11,0.15)  | #F59E0B (amber) |
| 6           | rgba(236,72,153,0.15)  | #EC4899 (pink) |

Overlap zone: `rgba(16,185,129,0.35)` fill with `#10B981` dashed border.

## Performance Notes

- Isochrone results are cached in-memory keyed by `{lat,lng,minutes,profile}`
- Slider changes are debounced at 300ms before triggering API calls
- Turf.js `simplify()` is applied before `intersect()` to reduce computation cost
- `useMemo` is used for polygon computations in hooks

## API Rate Limits

Mapbox free tier: 100,000 isochrone requests/month. Typical session uses ~15-25 API calls thanks to caching.

## NOVA Geographic Bias

- Geocoding uses `proximity` param biased to NOVA center (~38.88, -77.17)
- Geocoding uses `bbox` param constrained to DMV area: `-77.6,38.7,-77.0,39.0`
