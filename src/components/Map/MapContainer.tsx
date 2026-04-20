import { useCallback, useEffect, useRef } from 'react';
import Map, {
  Marker,
  type MapMouseEvent,
  type MapRef,
} from 'react-map-gl/mapbox';
import { useMeetZoneStore } from '../../context/MeetZoneContext';
import { IsochroneLayer } from './IsochroneLayer';
import { OverlapLayer } from './OverlapLayer';
import { CityMarkers } from './CityMarkers';
import { NOVA_CENTER, US_CENTER, PERSON_COLORS } from '../../lib/types';

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN as string;

interface MapContainerProps {
  onMapClick?: (lng: number, lat: number) => void;
}

export function MapContainer({ onMapClick }: MapContainerProps) {
  const mode = useMeetZoneStore((s) => s.mode);
  const people = useMeetZoneStore((s) => s.people);
  const overlapZone = useMeetZoneStore((s) => s.overlapZone);
  const overlapRelaxed = useMeetZoneStore((s) => s.overlapRelaxed);
  const rankings = useMeetZoneStore((s) => s.cityRankings);
  const mapRef = useRef<MapRef | null>(null);

  const handleClick = useCallback(
    (e: MapMouseEvent) => {
      onMapClick?.(e.lngLat.lng, e.lngLat.lat);
    },
    [onMapClick]
  );

  // Fit the map to include all people (and top cities in matchmaker mode).
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const coords: [number, number][] = [];
    for (const p of people) {
      if (p.coordinates) coords.push(p.coordinates);
    }
    if (mode === 'matchmaker' && rankings) {
      for (const r of rankings.slice(0, 5)) coords.push(r.city.coordinates);
    }

    if (coords.length < 2) return;

    let minLng = coords[0][0];
    let maxLng = coords[0][0];
    let minLat = coords[0][1];
    let maxLat = coords[0][1];
    for (const [lng, lat] of coords) {
      if (lng < minLng) minLng = lng;
      if (lng > maxLng) maxLng = lng;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    }

    map.fitBounds(
      [
        [minLng, minLat],
        [maxLng, maxLat],
      ],
      { padding: 60, duration: 800, maxZoom: 11 }
    );
  }, [mode, people, rankings]);

  const initialCenter = mode === 'matchmaker' ? US_CENTER : NOVA_CENTER;
  const initialZoom = mode === 'matchmaker' ? 4 : 10;

  return (
    <Map
      ref={mapRef}
      initialViewState={{
        longitude: initialCenter[0],
        latitude: initialCenter[1],
        zoom: initialZoom,
      }}
      style={{ width: '100%', height: '100%' }}
      mapStyle="mapbox://styles/mapbox/light-v11"
      mapboxAccessToken={MAPBOX_TOKEN}
      onClick={handleClick}
    >
      {mode === 'local' && people.map((person, index) => {
        if (!person.isochrone) return null;
        const colorIdx = index % PERSON_COLORS.length;
        return (
          <IsochroneLayer
            key={`iso-${person.id}`}
            id={`isochrone-${person.id}`}
            polygon={person.isochrone}
            fillColor={PERSON_COLORS[colorIdx].fill}
            borderColor={PERSON_COLORS[colorIdx].border}
          />
        );
      })}

      {mode === 'local' && overlapRelaxed && (
        <OverlapLayer
          id="overlap-relaxed"
          polygon={overlapRelaxed}
          fillColor="rgba(16,185,129,0.15)"
          borderColor="#10B981"
        />
      )}

      {mode === 'local' && overlapZone && (
        <OverlapLayer
          id="overlap-zone"
          polygon={overlapZone}
          fillColor="rgba(16,185,129,0.35)"
          borderColor="#10B981"
        />
      )}

      {mode === 'matchmaker' && <CityMarkers />}

      {people.map((person, index) => {
        if (!person.coordinates) return null;
        const colorIdx = index % PERSON_COLORS.length;
        return (
          <Marker
            key={`marker-${person.id}`}
            longitude={person.coordinates[0]}
            latitude={person.coordinates[1]}
          >
            <div
              className="w-6 h-6 rounded-full border-2 border-white shadow-md flex items-center justify-center text-white text-xs font-bold"
              style={{ backgroundColor: PERSON_COLORS[colorIdx].border }}
            >
              {person.name[0]}
            </div>
          </Marker>
        );
      })}
    </Map>
  );
}
