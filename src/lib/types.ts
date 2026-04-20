export interface Person {
  id: string;
  name: string;
  address: string;
  coordinates: [number, number] | null; // [lng, lat]
  color: string;
  isochrone: GeoJSON.Feature<GeoJSON.Polygon> | null;
  isochroneRelaxed: GeoJSON.Feature<GeoJSON.Polygon> | null;
}

export interface Settings {
  baseMinutes: number; // 5-45, default 15
  toleranceMinutes: number; // 0-15, default 5
  travelMode: 'driving' | 'walking' | 'cycling';
}

export interface AppState {
  people: Person[];
  settings: Settings;
  overlapZone: GeoJSON.Feature | null;
  overlapRelaxed: GeoJSON.Feature | null;
  isLoading: boolean;
  error: string | null;
}

export type TravelProfile = 'driving' | 'walking' | 'cycling';

export type AppMode = 'local' | 'matchmaker';

export type ScoringMethod = 'min-max' | 'min-sum' | 'min-variance';

export type MatchmakerTravelMode = 'driving' | 'flight';

export interface IsochroneParams {
  lng: number;
  lat: number;
  minutes: number;
  profile: TravelProfile;
  token: string;
}

export interface IsochroneResult {
  polygon: GeoJSON.Feature<GeoJSON.Polygon>;
  minutes: number;
  profile: string;
}

export const PERSON_COLORS = [
  { fill: 'rgba(59,130,246,0.15)', border: '#3B82F6' },   // blue
  { fill: 'rgba(239,68,68,0.15)', border: '#EF4444' },    // red
  { fill: 'rgba(34,197,94,0.15)', border: '#22C55E' },    // green
  { fill: 'rgba(168,85,247,0.15)', border: '#A855F7' },   // purple
  { fill: 'rgba(245,158,11,0.15)', border: '#F59E0B' },   // amber
  { fill: 'rgba(236,72,153,0.15)', border: '#EC4899' },   // pink
] as const;

export const OVERLAP_STYLE = {
  fill: 'rgba(16,185,129,0.35)',
  border: '#10B981',
} as const;

export const NOVA_CENTER: [number, number] = [-77.17, 38.88];
export const NOVA_BBOX: [number, number, number, number] = [-77.6, 38.7, -77.0, 39.0];

export const US_CENTER: [number, number] = [-98.5, 39.8];

export interface City {
  name: string;
  state: string;
  coordinates: [number, number]; // [lng, lat]
}

export interface CityRanking {
  city: City;
  travelTimes: number[]; // seconds, indexed by person (same order as people array)
  maxTime: number; // seconds
  sumTime: number; // seconds
  variance: number; // seconds^2
  score: number; // based on active scoring method
}
