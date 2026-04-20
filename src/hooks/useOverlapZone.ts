import { useEffect, useMemo } from 'react';
import { computeOverlap } from '../lib/geometry';
import { useMeetZoneStore } from '../context/MeetZoneContext';

export function useOverlapZone(): void {
  const mode = useMeetZoneStore((s) => s.mode);
  const people = useMeetZoneStore((s) => s.people);
  const setOverlapZone = useMeetZoneStore((s) => s.setOverlapZone);
  const setOverlapRelaxed = useMeetZoneStore((s) => s.setOverlapRelaxed);

  const basePolygons = useMemo(
    () =>
      people
        .filter((p) => p.isochrone !== null)
        .map((p) => p.isochrone!),
    [people]
  );

  const relaxedPolygons = useMemo(
    () =>
      people
        .filter((p) => p.isochroneRelaxed !== null)
        .map((p) => p.isochroneRelaxed!),
    [people]
  );

  useEffect(() => {
    if (mode !== 'local' || basePolygons.length < 2) {
      setOverlapZone(null);
      setOverlapRelaxed(null);
      return;
    }
    const overlap = computeOverlap(basePolygons);
    setOverlapZone(overlap);

    const overlapRelaxed = computeOverlap(relaxedPolygons);
    setOverlapRelaxed(overlapRelaxed);
  }, [mode, basePolygons, relaxedPolygons, setOverlapZone, setOverlapRelaxed]);
}
