import type { IsochroneParams, IsochroneResult } from './types';

const cache = new Map<string, IsochroneResult>();

function cacheKey(params: IsochroneParams): string {
  return `${params.lat.toFixed(4)},${params.lng.toFixed(4)}|${params.minutes}|${params.profile}`;
}

export function clearCacheForLocation(lng: number, lat: number): void {
  const prefix = `${lat.toFixed(4)},${lng.toFixed(4)}`;
  for (const key of cache.keys()) {
    if (key.startsWith(prefix)) {
      cache.delete(key);
    }
  }
}

export async function fetchIsochrone(params: IsochroneParams): Promise<IsochroneResult> {
  const key = cacheKey(params);
  const cached = cache.get(key);
  if (cached) return cached;

  const url = `https://api.mapbox.com/isochrone/v1/mapbox/${params.profile}/${params.lng},${params.lat}?contours_minutes=${params.minutes}&polygons=true&access_token=${params.token}`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Isochrone API failed: ${res.status}`);
  }

  const data = await res.json();
  const feature = data.features?.[0];
  if (!feature) {
    throw new Error('No isochrone polygon returned');
  }

  const result: IsochroneResult = {
    polygon: feature as GeoJSON.Feature<GeoJSON.Polygon>,
    minutes: params.minutes,
    profile: params.profile,
  };

  cache.set(key, result);
  return result;
}

export async function fetchIsochronePair(
  lng: number,
  lat: number,
  baseMinutes: number,
  toleranceMinutes: number,
  profile: IsochroneParams['profile'],
  token: string
): Promise<{ base: IsochroneResult; relaxed: IsochroneResult }> {
  const relaxedMinutes = baseMinutes + toleranceMinutes;

  const [base, relaxed] = await Promise.all([
    fetchIsochrone({ lng, lat, minutes: baseMinutes, profile, token }),
    toleranceMinutes > 0
      ? fetchIsochrone({ lng, lat, minutes: relaxedMinutes, profile, token })
      : fetchIsochrone({ lng, lat, minutes: baseMinutes, profile, token }),
  ]);

  return { base, relaxed };
}
