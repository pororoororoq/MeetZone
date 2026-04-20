import { useEffect, useRef } from 'react';
import { useMeetZoneStore } from '../context/MeetZoneContext';
import { CANDIDATE_CITIES } from '../lib/cities';
import { fetchDurationMatrix } from '../lib/matrix';
import { flightTimeSeconds } from '../lib/flight';
import { rankCities } from '../lib/scoring';

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN as string;
const DEBOUNCE_MS = 300;

export function useCityMatchmaker(): void {
  const mode = useMeetZoneStore((s) => s.mode);
  const people = useMeetZoneStore((s) => s.people);
  const travelMode = useMeetZoneStore((s) => s.matchmaker.travelMode);
  const scoringMethod = useMeetZoneStore((s) => s.matchmaker.scoringMethod);
  const setCityRankings = useMeetZoneStore((s) => s.setCityRankings);
  const setLoading = useMeetZoneStore((s) => s.setLoading);
  const setError = useMeetZoneStore((s) => s.setError);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cache the expensive matrix result, re-rank cheaply when scoringMethod changes.
  const matrixCacheRef = useRef<{
    key: string;
    durations: number[][];
  } | null>(null);

  useEffect(() => {
    if (mode !== 'matchmaker') {
      setCityRankings(null);
      return;
    }

    const peopleWithCoords = people.filter((p) => p.coordinates !== null);
    if (peopleWithCoords.length < 2) {
      setCityRankings(null);
      return;
    }

    const sources = peopleWithCoords.map((p) => p.coordinates!);
    const cacheKey = `${travelMode}|${sources
      .map((c) => `${c[0].toFixed(4)},${c[1].toFixed(4)}`)
      .join(';')}`;

    const rankFromDurations = (durations: number[][]) => {
      const rankings = rankCities(CANDIDATE_CITIES, durations, scoringMethod);
      setCityRankings(rankings);
    };

    // Fast path: same people + travel mode, only scoring changed.
    if (matrixCacheRef.current && matrixCacheRef.current.key === cacheKey) {
      rankFromDurations(matrixCacheRef.current.durations);
      return;
    }

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        let durations: number[][];

        if (travelMode === 'flight') {
          // Local computation, no API call.
          durations = sources.map((src) =>
            CANDIDATE_CITIES.map((city) => flightTimeSeconds(src, city.coordinates))
          );
        } else {
          const rawMatrix = await fetchDurationMatrix({
            sources,
            destinations: CANDIDATE_CITIES.map((c) => c.coordinates),
            profile: 'driving',
            token: MAPBOX_TOKEN,
          });
          // Replace unreachable (null) with a very large penalty so the city
          // gets pushed to the bottom of the ranking rather than breaking math.
          const PENALTY = 60 * 60 * 100; // 100 hours
          durations = rawMatrix.map((row) => row.map((d) => d ?? PENALTY));
        }

        matrixCacheRef.current = { key: cacheKey, durations };
        rankFromDurations(durations);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to compute rankings';
        setError(message);
        setCityRankings(null);
      } finally {
        setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    mode,
    travelMode,
    scoringMethod,
    people.map((p) => `${p.id}:${p.coordinates}`).join(','),
  ]);
}
