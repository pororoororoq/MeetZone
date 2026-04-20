// Approximate flight time between two coordinates.
// Uses great-circle distance with a typical commercial cruising speed
// plus fixed overhead for security, taxi, boarding, and connection buffers.

const CRUISE_MPH = 500;
const OVERHEAD_HOURS = 2.5;
const EARTH_RADIUS_MILES = 3958.8;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

export function haversineMiles(
  a: [number, number],
  b: [number, number]
): number {
  const [lng1, lat1] = a;
  const [lng2, lat2] = b;

  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const lat1Rad = toRadians(lat1);
  const lat2Rad = toRadians(lat2);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1Rad) * Math.cos(lat2Rad) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_MILES * Math.asin(Math.sqrt(h));
}

export function flightTimeSeconds(
  from: [number, number],
  to: [number, number]
): number {
  const miles = haversineMiles(from, to);
  const hours = miles / CRUISE_MPH + OVERHEAD_HOURS;
  return hours * 3600;
}
