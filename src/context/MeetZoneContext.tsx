import { create } from 'zustand';
import type { Person, Settings, TravelProfile } from '../lib/types';
import { PERSON_COLORS } from '../lib/types';

interface MeetZoneState {
  people: Person[];
  settings: Settings;
  overlapZone: GeoJSON.Feature | null;
  overlapRelaxed: GeoJSON.Feature | null;
  isLoading: boolean;
  error: string | null;

  addPerson: (name: string, address: string, coordinates: [number, number]) => void;
  removePerson: (id: string) => void;
  updatePersonIsochrone: (
    id: string,
    isochrone: GeoJSON.Feature<GeoJSON.Polygon> | null,
    isochroneRelaxed: GeoJSON.Feature<GeoJSON.Polygon> | null
  ) => void;
  setBaseMinutes: (minutes: number) => void;
  setToleranceMinutes: (minutes: number) => void;
  setTravelMode: (mode: TravelProfile) => void;
  setOverlapZone: (zone: GeoJSON.Feature | null) => void;
  setOverlapRelaxed: (zone: GeoJSON.Feature | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
}

let nextId = 1;

export const useMeetZoneStore = create<MeetZoneState>((set) => ({
  people: [],
  settings: {
    baseMinutes: 15,
    toleranceMinutes: 5,
    travelMode: 'driving',
  },
  overlapZone: null,
  overlapRelaxed: null,
  isLoading: false,
  error: null,

  addPerson: (name, address, coordinates) =>
    set((state) => {
      if (state.people.length >= 6) return state;
      const colorIndex = state.people.length % PERSON_COLORS.length;
      const person: Person = {
        id: String(nextId++),
        name,
        address,
        coordinates,
        color: PERSON_COLORS[colorIndex].border,
        isochrone: null,
        isochroneRelaxed: null,
      };
      return { people: [...state.people, person] };
    }),

  removePerson: (id) =>
    set((state) => ({
      people: state.people.filter((p) => p.id !== id),
      overlapZone: null,
      overlapRelaxed: null,
    })),

  updatePersonIsochrone: (id, isochrone, isochroneRelaxed) =>
    set((state) => ({
      people: state.people.map((p) =>
        p.id === id ? { ...p, isochrone, isochroneRelaxed } : p
      ),
    })),

  setBaseMinutes: (minutes) =>
    set((state) => ({
      settings: { ...state.settings, baseMinutes: minutes },
    })),

  setToleranceMinutes: (minutes) =>
    set((state) => ({
      settings: { ...state.settings, toleranceMinutes: minutes },
    })),

  setTravelMode: (mode) =>
    set((state) => ({
      settings: { ...state.settings, travelMode: mode },
    })),

  setOverlapZone: (zone) => set({ overlapZone: zone }),
  setOverlapRelaxed: (zone) => set({ overlapRelaxed: zone }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
}));
