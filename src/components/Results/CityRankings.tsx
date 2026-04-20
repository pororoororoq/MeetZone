import { useMeetZoneStore } from '../../context/MeetZoneContext';
import { PERSON_COLORS } from '../../lib/types';

function formatDuration(seconds: number): string {
  const hours = seconds / 3600;
  if (hours < 1) return `${Math.round(seconds / 60)} min`;
  if (hours < 10) return `${hours.toFixed(1)} h`;
  return `${Math.round(hours)} h`;
}

export function CityRankings() {
  const rankings = useMeetZoneStore((s) => s.cityRankings);
  const people = useMeetZoneStore((s) => s.people);
  const isLoading = useMeetZoneStore((s) => s.isLoading);
  const error = useMeetZoneStore((s) => s.error);

  if (error) {
    return (
      <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-sm text-red-600">{error}</p>
      </div>
    );
  }

  if (isLoading && !rankings) {
    return (
      <div className="space-y-2">
        <div className="h-14 bg-gray-100 rounded-lg animate-pulse" />
        <div className="h-14 bg-gray-100 rounded-lg animate-pulse" />
        <div className="h-14 bg-gray-100 rounded-lg animate-pulse" />
      </div>
    );
  }

  const peopleWithCoords = people.filter((p) => p.coordinates);
  if (peopleWithCoords.length < 2) {
    return (
      <p className="text-sm text-gray-400 italic text-center">
        Add at least 2 people to rank candidate cities.
      </p>
    );
  }

  if (!rankings || rankings.length === 0) return null;

  const top = rankings.slice(0, 8);

  return (
    <div className="space-y-2">
      <h3 className="text-sm font-semibold text-gray-800">Top Cities</h3>
      <ol className="space-y-2">
        {top.map((r, idx) => (
          <li
            key={`${r.city.name}-${r.city.state}`}
            className={`p-3 rounded-lg border ${
              idx === 0
                ? 'bg-emerald-50 border-emerald-300'
                : 'bg-white border-gray-200'
            }`}
          >
            <div className="flex items-baseline justify-between mb-1">
              <div className="flex items-baseline gap-2">
                <span className="text-xs font-semibold text-gray-400 w-4">
                  {idx + 1}.
                </span>
                <span className="text-sm font-semibold text-gray-900">
                  {r.city.name}, {r.city.state}
                </span>
              </div>
              <span className="text-xs text-gray-500">
                max {formatDuration(r.maxTime)}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5 ml-6">
              {peopleWithCoords.map((person, personIdx) => {
                const colorIdx = personIdx % PERSON_COLORS.length;
                const time = r.travelTimes[personIdx];
                return (
                  <span
                    key={person.id}
                    className="inline-flex items-center gap-1 text-xs text-gray-600 bg-gray-100 rounded-full px-2 py-0.5"
                    title={`${person.name}: ${formatDuration(time)}`}
                  >
                    <span
                      className="w-2 h-2 rounded-full"
                      style={{ backgroundColor: PERSON_COLORS[colorIdx].border }}
                    />
                    {formatDuration(time)}
                  </span>
                );
              })}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
