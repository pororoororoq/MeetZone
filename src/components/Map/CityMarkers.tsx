import { Marker } from 'react-map-gl/mapbox';
import { useMeetZoneStore } from '../../context/MeetZoneContext';

const TOP_N = 5;

export function CityMarkers() {
  const rankings = useMeetZoneStore((s) => s.cityRankings);
  if (!rankings || rankings.length === 0) return null;

  const top = rankings.slice(0, TOP_N);

  return (
    <>
      {top.map((r, idx) => (
        <Marker
          key={`city-${r.city.name}-${r.city.state}`}
          longitude={r.city.coordinates[0]}
          latitude={r.city.coordinates[1]}
        >
          <div
            className={`flex items-center gap-1 px-2 py-1 rounded-full shadow-md text-xs font-semibold border-2 ${
              idx === 0
                ? 'bg-emerald-500 text-white border-white'
                : 'bg-white text-gray-800 border-emerald-400'
            }`}
            title={`${r.city.name}, ${r.city.state}`}
          >
            <span>{idx + 1}</span>
            <span className="hidden md:inline">{r.city.name}</span>
          </div>
        </Marker>
      ))}
    </>
  );
}
