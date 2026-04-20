import { useState, useCallback } from 'react';
import { geocodeAddress } from '../lib/geocode';
import { useMeetZoneStore } from '../context/MeetZoneContext';

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN as string;

interface UseGeocoderReturn {
  geocode: (query: string) => Promise<{ coordinates: [number, number]; placeName: string } | null>;
  isGeocoding: boolean;
  geocodeError: string | null;
}

export function useGeocoder(): UseGeocoderReturn {
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [geocodeError, setGeocodeError] = useState<string | null>(null);
  const mode = useMeetZoneStore((s) => s.mode);

  const geocode = useCallback(
    async (query: string) => {
      setIsGeocoding(true);
      setGeocodeError(null);
      try {
        const scope = mode === 'matchmaker' ? 'us' : 'nova';
        const result = await geocodeAddress(query, MAPBOX_TOKEN, { scope });
        if (!result) {
          setGeocodeError('Address not found');
          return null;
        }
        return result;
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Geocoding failed';
        setGeocodeError(message);
        return null;
      } finally {
        setIsGeocoding(false);
      }
    },
    [mode]
  );

  return { geocode, isGeocoding, geocodeError };
}
