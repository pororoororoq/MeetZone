# CLAUDE.md - MeetZone

## Project Overview

MeetZone is a web app for finding a fair meetup location for a group. It has two modes:

- **Local mode**: computes travel-time isochrones (Mapbox Isochrone API) for each person and finds the polygon intersection (Turf.js). Biased to Northern Virginia geocoding.
- **Matchmaker mode**: scores a curated list of ~50 major US cities by combined travel time from everyone (Mapbox Matrix API for driving, great-circle approximation for flights). Useful for cross-country groups.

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
│   ├── types.ts                  # All shared types, color palette, constants
│   ├── cities.ts                 # Curated list of ~50 major US metros (matchmaker mode)
│   ├── geocode.ts                # Mapbox Geocoding API wrapper (scope: 'nova' | 'us')
│   ├── isochrone.ts              # Mapbox Isochrone API wrapper + in-memory cache
│   ├── matrix.ts                 # Mapbox Matrix API wrapper (batches to fit 25-coord limit)
│   ├── flight.ts                 # Haversine + flight-time approximation
│   ├── geometry.ts               # Turf.js polygon intersection, area, centroid
│   └── scoring.ts                # Rank cities by min-max / min-sum / min-variance
├── context/
│   └── MeetZoneContext.tsx       # Zustand store (mode, people, settings, rankings, overlap)
├── hooks/
│   ├── useGeocoder.ts            # Address → coordinates (mode-aware scope)
│   ├── useIsochrone.ts           # Fetches isochrones in local mode (debounced 300ms)
│   ├── useOverlapZone.ts         # Computes polygon intersection in local mode
│   └── useCityMatchmaker.ts      # Matrix + scoring in matchmaker mode (debounced, cached)
├── components/
│   ├── Map/
│   │   ├── MapContainer.tsx      # Mapbox map; auto-fits bounds to people + top cities
│   │   ├── IsochroneLayer.tsx    # Single isochrone polygon (fill + border)
│   │   ├── OverlapLayer.tsx      # Overlap zone (dashed border)
│   │   └── CityMarkers.tsx       # Top-5 ranked city pins in matchmaker mode
│   ├── PeoplePanel/
│   │   ├── PersonForm.tsx        # Add person (placeholder adapts to mode)
│   │   └── PeopleList.tsx        # List of added people with remove button
│   ├── Controls/
│   │   ├── ModeToggle.tsx        # Local Area / Find a City switch
│   │   ├── TimeSlider.tsx        # Max commute time slider (local)
│   │   ├── ToleranceSlider.tsx   # Tolerance slider (local)
│   │   ├── TravelModeToggle.tsx  # Drive / bike / walk (local)
│   │   └── MatchmakerControls.tsx # Drive/fly + fairness scoring method (matchmaker)
│   └── Results/
│       ├── OverlapInfo.tsx       # Overlap stats + no-overlap message (local)
│       └── CityRankings.tsx      # Ranked city list with per-person travel time (matchmaker)
├── App.tsx                       # Main layout: sidebar + map; switches controls by mode
├── main.tsx                      # Entry point
├── index.css                     # Tailwind imports
└── vite-env.d.ts                 # Vite/env type declarations
```

## Architecture & Data Flow

### Local mode
1. User adds people (name + address) → `PersonForm` geocodes via `lib/geocode.ts` (NOVA-biased)
2. `useIsochrone` hook watches people + settings, debounces 300ms, fetches isochrones via `lib/isochrone.ts` (cached by `{lat,lng,minutes,profile}`)
3. `useOverlapZone` hook computes intersection of all isochrone polygons via `lib/geometry.ts` (Turf.js `intersect`)
4. Map renders individual isochrones (colored per person) + overlap zone (green, dashed border)

### Matchmaker mode
1. User adds people (address can be anywhere in the US) → `PersonForm` geocodes with `scope: 'us'`
2. `useCityMatchmaker` hook runs on (mode | people | travel mode | scoring) changes, debounced 300ms
3. For driving: `lib/matrix.ts` calls Mapbox Matrix API in batches (≤25 coords/call), returning `people × cities` durations. For flights: `lib/flight.ts` approximates locally as `haversine / 500 mph + 2.5 h`.
4. `lib/scoring.ts` ranks cities by the chosen method (min-max / min-sum / min-variance); top 5 are rendered as map markers, top 8 in the sidebar
5. Matrix results are cached in a hook-local ref keyed by `{travelMode, peopleCoords}` so changing the scoring method re-ranks without refetching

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
