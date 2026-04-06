# MeetZone

A web app that finds the optimal meetup area for a group of friends in Northern Virginia by computing travel-time isochrones and finding the overlap zone where everyone has a roughly equal commute.

## Setup

```bash
npm install
cp .env.example .env
# Add your Mapbox access token to .env
npm run dev
```

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Map**: Mapbox GL JS (react-map-gl)
- **Geospatial**: Turf.js
- **Styling**: Tailwind CSS
- **State**: Zustand
