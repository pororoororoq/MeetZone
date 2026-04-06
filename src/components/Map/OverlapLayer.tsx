import { Source, Layer } from 'react-map-gl/mapbox';

interface OverlapLayerProps {
  id: string;
  polygon: GeoJSON.Feature;
  fillColor: string;
  borderColor: string;
}

export function OverlapLayer({ id, polygon, fillColor, borderColor }: OverlapLayerProps) {
  return (
    <Source id={id} type="geojson" data={polygon}>
      <Layer
        id={`${id}-fill`}
        type="fill"
        paint={{
          'fill-color': fillColor,
          'fill-opacity': 1,
        }}
      />
      <Layer
        id={`${id}-border`}
        type="line"
        paint={{
          'line-color': borderColor,
          'line-width': 3,
          'line-dasharray': [3, 2],
          'line-opacity': 0.9,
        }}
      />
    </Source>
  );
}
