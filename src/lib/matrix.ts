// Mapbox Directions Matrix API wrapper.
// https://docs.mapbox.com/api/navigation/matrix/
//
// Returns a durations matrix (seconds) from each source to each destination.
// Max 25 coordinates total per request for the driving profile, so we batch
// destinations into chunks sized to fit alongside the sources.

const MAX_COORDINATES = 25;

export interface MatrixRequest {
  sources: [number, number][]; // [lng, lat][]
  destinations: [number, number][]; // [lng, lat][]
  profile: 'driving' | 'walking' | 'cycling';
  token: string;
}

// durations[i][j] = seconds from sources[i] to destinations[j]. null if unreachable.
export type DurationMatrix = (number | null)[][];

async function fetchMatrixBatch(
  sources: [number, number][],
  destBatch: [number, number][],
  profile: string,
  token: string
): Promise<(number | null)[][]> {
  const allCoords = [...sources, ...destBatch];
  const coordStr = allCoords.map((c) => `${c[0]},${c[1]}`).join(';');

  const sourceIdxs = sources.map((_, i) => i).join(';');
  const destIdxs = destBatch.map((_, i) => sources.length + i).join(';');

  const params = new URLSearchParams({
    annotations: 'duration',
    sources: sourceIdxs,
    destinations: destIdxs,
    access_token: token,
  });

  const url = `https://api.mapbox.com/directions-matrix/v1/mapbox/${profile}/${coordStr}?${params}`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Matrix API failed: ${res.status}`);
  }

  const data = (await res.json()) as { durations?: (number | null)[][] };
  if (!data.durations) {
    throw new Error('Matrix API returned no durations');
  }
  return data.durations;
}

export async function fetchDurationMatrix(
  req: MatrixRequest
): Promise<DurationMatrix> {
  const { sources, destinations, profile, token } = req;
  if (sources.length === 0 || destinations.length === 0) return [];

  const batchSize = Math.max(1, MAX_COORDINATES - sources.length);
  const result: DurationMatrix = sources.map(() => []);

  for (let start = 0; start < destinations.length; start += batchSize) {
    const batch = destinations.slice(start, start + batchSize);
    const batchDurations = await fetchMatrixBatch(sources, batch, profile, token);
    for (let i = 0; i < sources.length; i++) {
      result[i].push(...batchDurations[i]);
    }
  }

  return result;
}
