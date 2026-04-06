import { Source, Layer } from 'react-map-gl/mapbox';

interface IsochroneLayerProps {
  id: string;
  polygon: GeoJSON.Feature<GeoJSON.Polygon>;
  fillColor: string;
  borderColor: string;
}

export function IsochroneLayer({ id, polygon, fillColor, borderColor }: IsochroneLayerProps) {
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
          'line-width': 2,
          'line-opacity': 0.8,
        }}
      />
    </Source>
  );
}
