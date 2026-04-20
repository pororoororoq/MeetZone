import { useEffect, useRef, useCallback } from 'react';
import { fetchIsochronePair } from '../lib/isochrone';
import { useMeetZoneStore } from '../context/MeetZoneContext';

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN as string;
const DEBOUNCE_MS = 300;

export function useIsochrone(): void {
  const mode = useMeetZoneStore((s) => s.mode);
  const people = useMeetZoneStore((s) => s.people);
  const settings = useMeetZoneStore((s) => s.settings);
  const updatePersonIsochrone = useMeetZoneStore((s) => s.updatePersonIsochrone);
  const setLoading = useMeetZoneStore((s) => s.setLoading);
  const setError = useMeetZoneStore((s) => s.setError);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchAll = useCallback(async () => {
    if (mode !== 'local') return;
    const peopleWithCoords = people.filter((p) => p.coordinates);
    if (peopleWithCoords.length === 0) return;

    setLoading(true);
    setError(null);

    try {
      await Promise.all(
        peopleWithCoords.map(async (person) => {
          if (!person.coordinates) return;
          const { base, relaxed } = await fetchIsochronePair(
            person.coordinates[0],
            person.coordinates[1],
            settings.baseMinutes,
            settings.toleranceMinutes,
            settings.travelMode,
            MAPBOX_TOKEN
          );
          updatePersonIsochrone(person.id, base.polygon, relaxed.polygon);
        })
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch isochrones';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [mode, people.map((p) => `${p.id}:${p.coordinates}`).join(','), settings.baseMinutes, settings.toleranceMinutes, settings.travelMode]);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(fetchAll, DEBOUNCE_MS);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [fetchAll]);
}
