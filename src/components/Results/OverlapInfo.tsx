import { useMemo } from 'react';
import { useMeetZoneStore } from '../../context/MeetZoneContext';
import { getOverlapArea, getOverlapCentroid } from '../../lib/geometry';

export function OverlapInfo() {
  const overlapZone = useMeetZoneStore((s) => s.overlapZone);
  const overlapRelaxed = useMeetZoneStore((s) => s.overlapRelaxed);
  const people = useMeetZoneStore((s) => s.people);
  const isLoading = useMeetZoneStore((s) => s.isLoading);
  const error = useMeetZoneStore((s) => s.error);

  const stats = useMemo(() => {
    if (!overlapZone) return null;
    try {
      const area = getOverlapArea(overlapZone as GeoJSON.Feature<GeoJSON.Polygon | GeoJSON.MultiPolygon>);
      const centroid = getOverlapCentroid(overlapZone as GeoJSON.Feature<GeoJSON.Polygon | GeoJSON.MultiPolygon>);
      return { area, centroid };
    } catch {
      return null;
    }
  }, [overlapZone]);

  const relaxedStats = useMemo(() => {
    if (!overlapRelaxed) return null;
    try {
      const area = getOverlapArea(overlapRelaxed as GeoJSON.Feature<GeoJSON.Polygon | GeoJSON.MultiPolygon>);
      return { area };
    } catch {
      return null;
    }
  }, [overlapRelaxed]);

  if (error) {
    return (
      <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-sm text-red-600">{error}</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-2">
        <div className="h-4 bg-gray-200 rounded animate-pulse" />
        <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
      </div>
    );
  }

  const peopleWithCoords = people.filter((p) => p.coordinates);

  if (peopleWithCoords.length < 2) {
    return (
      <p className="text-sm text-gray-400 italic text-center">
        Add at least 2 people to find the overlap zone.
      </p>
    );
  }

  if (!overlapZone && !overlapRelaxed) {
    return (
      <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
        <p className="text-sm text-amber-700 font-medium">No common zone found</p>
        <p className="text-xs text-amber-600 mt-1">
          Try increasing the commute time or tolerance.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-gray-800">Overlap Zone</h3>

      {stats && (
        <div className="grid grid-cols-2 gap-2">
          <div className="p-2 bg-emerald-50 rounded-lg">
            <p className="text-xs text-emerald-600">Area</p>
            <p className="text-sm font-semibold text-emerald-800">
              {stats.area < 0.1 ? stats.area.toFixed(3) : stats.area.toFixed(1)} sq mi
            </p>
          </div>
          <div className="p-2 bg-emerald-50 rounded-lg">
            <p className="text-xs text-emerald-600">Center</p>
            <p className="text-sm font-semibold text-emerald-800">
              {stats.centroid[1].toFixed(3)}, {stats.centroid[0].toFixed(3)}
            </p>
          </div>
        </div>
      )}

      {!stats && overlapRelaxed && relaxedStats && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
          <p className="text-sm text-emerald-700">
            No strict overlap, but a relaxed zone exists ({relaxedStats.area.toFixed(1)} sq mi)
          </p>
        </div>
      )}
    </div>
  );
}
