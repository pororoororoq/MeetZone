import * as turf from '@turf/turf';

export function computeOverlap(
  polygons: GeoJSON.Feature<GeoJSON.Polygon>[]
): GeoJSON.Feature<GeoJSON.Polygon | GeoJSON.MultiPolygon> | null {
  if (polygons.length === 0) return null;
  if (polygons.length === 1) return polygons[0];

  try {
    let result: GeoJSON.Feature<GeoJSON.Polygon | GeoJSON.MultiPolygon> | null = polygons[0];

    for (let i = 1; i < polygons.length; i++) {
      if (!result) return null;
      const simplified: GeoJSON.Feature<GeoJSON.Polygon | GeoJSON.MultiPolygon> = turf.simplify(polygons[i], { tolerance: 0.001, highQuality: true });
      const resultSimplified: GeoJSON.Feature<GeoJSON.Polygon | GeoJSON.MultiPolygon> = turf.simplify(result, { tolerance: 0.001, highQuality: true });
      result = turf.intersect(
        turf.featureCollection([resultSimplified, simplified])
      );
      if (!result) return null;
    }

    return result;
  } catch {
    return null;
  }
}

export function getOverlapArea(
  overlap: GeoJSON.Feature<GeoJSON.Polygon | GeoJSON.MultiPolygon>
): number {
  // Returns area in square miles
  const areaKm2 = turf.area(overlap) / 1_000_000;
  return areaKm2 * 0.386102;
}

export function getOverlapCentroid(
  overlap: GeoJSON.Feature<GeoJSON.Polygon | GeoJSON.MultiPolygon>
): [number, number] {
  const centroid = turf.centroid(overlap);
  return centroid.geometry.coordinates as [number, number];
}
