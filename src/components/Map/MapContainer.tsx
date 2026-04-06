import { useCallback } from 'react';
import Map, { Marker, type MapMouseEvent } from 'react-map-gl/mapbox';
import { useMeetZoneStore } from '../../context/MeetZoneContext';
import { IsochroneLayer } from './IsochroneLayer';
import { OverlapLayer } from './OverlapLayer';
import { NOVA_CENTER, PERSON_COLORS } from '../../lib/types';

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN as string;

interface MapContainerProps {
  onMapClick?: (lng: number, lat: number) => void;
}

export function MapContainer({ onMapClick }: MapContainerProps) {
  const people = useMeetZoneStore((s) => s.people);
  const overlapZone = useMeetZoneStore((s) => s.overlapZone);
  const overlapRelaxed = useMeetZoneStore((s) => s.overlapRelaxed);

  const handleClick = useCallback(
    (e: MapMouseEvent) => {
      onMapClick?.(e.lngLat.lng, e.lngLat.lat);
    },
    [onMapClick]
  );

  return (
    <Map
      initialViewState={{
        longitude: NOVA_CENTER[0],
        latitude: NOVA_CENTER[1],
        zoom: 10,
      }}
      style={{ width: '100%', height: '100%' }}
      mapStyle="mapbox://styles/mapbox/light-v11"
      mapboxAccessToken={MAPBOX_TOKEN}
      onClick={handleClick}
    >
      {people.map((person, index) => {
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

      {overlapRelaxed && (
        <OverlapLayer
          id="overlap-relaxed"
          polygon={overlapRelaxed}
          fillColor="rgba(16,185,129,0.15)"
          borderColor="#10B981"
        />
      )}

      {overlapZone && (
        <OverlapLayer
          id="overlap-zone"
          polygon={overlapZone}
          fillColor="rgba(16,185,129,0.35)"
          borderColor="#10B981"
        />
      )}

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
