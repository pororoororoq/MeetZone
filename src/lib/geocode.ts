import { NOVA_CENTER, NOVA_BBOX } from './types';

interface GeocodeResult {
  coordinates: [number, number]; // [lng, lat]
  placeName: string;
}

export async function geocodeAddress(
  query: string,
  token: string
): Promise<GeocodeResult | null> {
  const params = new URLSearchParams({
    access_token: token,
    proximity: `${NOVA_CENTER[0]},${NOVA_CENTER[1]}`,
    bbox: NOVA_BBOX.join(','),
    limit: '1',
    types: 'address,place,poi',
  });

  const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?${params}`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Geocoding failed: ${res.status}`);
  }

  const data = await res.json();
  const feature = data.features?.[0];
  if (!feature) return null;

  return {
    coordinates: feature.center as [number, number],
    placeName: feature.place_name as string,
  };
}

export async function reverseGeocode(
  lng: number,
  lat: number,
  token: string
): Promise<string> {
  const params = new URLSearchParams({
    access_token: token,
    limit: '1',
    types: 'address,place',
  });

  const url = `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?${params}`;

  const res = await fetch(url);
  if (!res.ok) return `${lat.toFixed(4)}, ${lng.toFixed(4)}`;

  const data = await res.json();
  return data.features?.[0]?.place_name ?? `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
}
