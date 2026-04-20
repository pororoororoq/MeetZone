import { NOVA_CENTER, NOVA_BBOX, US_CENTER } from './types';

interface GeocodeResult {
  coordinates: [number, number]; // [lng, lat]
  placeName: string;
}

interface GeocodeOptions {
  // 'nova' biases to the DMV area (tight bbox + proximity).
  // 'us' biases to the continental US with no bbox constraint.
  scope: 'nova' | 'us';
}

export async function geocodeAddress(
  query: string,
  token: string,
  options: GeocodeOptions = { scope: 'nova' }
): Promise<GeocodeResult | null> {
  const params = new URLSearchParams({
    access_token: token,
    limit: '1',
    types: 'address,place,poi',
  });

  if (options.scope === 'nova') {
    params.set('proximity', `${NOVA_CENTER[0]},${NOVA_CENTER[1]}`);
    params.set('bbox', NOVA_BBOX.join(','));
  } else {
    params.set('proximity', `${US_CENTER[0]},${US_CENTER[1]}`);
    params.set('country', 'us');
  }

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
