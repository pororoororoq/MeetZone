import { useMeetZoneStore } from '../../context/MeetZoneContext';
import type { MatchmakerTravelMode, ScoringMethod } from '../../lib/types';

const travelModes: { value: MatchmakerTravelMode; label: string; icon: string }[] = [
  { value: 'driving', label: 'Drive', icon: '🚗' },
  { value: 'flight', label: 'Fly', icon: '✈️' },
];

const scoringOptions: { value: ScoringMethod; label: string; hint: string }[] = [
  { value: 'min-max', label: 'Fairest', hint: 'Minimize the longest trip' },
  { value: 'min-sum', label: 'Shortest total', hint: 'Minimize total travel time' },
  { value: 'min-variance', label: 'Most equal', hint: 'Minimize variance in travel time' },
];

export function MatchmakerControls() {
  const travelMode = useMeetZoneStore((s) => s.matchmaker.travelMode);
  const setMatchmakerTravelMode = useMeetZoneStore((s) => s.setMatchmakerTravelMode);
  const scoringMethod = useMeetZoneStore((s) => s.matchmaker.scoringMethod);
  const setScoringMethod = useMeetZoneStore((s) => s.setScoringMethod);

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Travel Mode</label>
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
          {travelModes.map((m) => (
            <button
              key={m.value}
              onClick={() => setMatchmakerTravelMode(m.value)}
              className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${
                travelMode === m.value
                  ? 'bg-white text-emerald-700 shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <span className="mr-1">{m.icon}</span>
              {m.label}
            </button>
          ))}
        </div>
        {travelMode === 'flight' && (
          <p className="text-xs text-gray-400 mt-1">
            Approximated as great-circle distance &#247; 500 mph + 2.5 h overhead.
          </p>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Fairness</label>
        <div className="space-y-1">
          {scoringOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => setScoringMethod(opt.value)}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors ${
                scoringMethod === opt.value
                  ? 'bg-emerald-50 border border-emerald-300 text-emerald-800'
                  : 'bg-gray-50 border border-transparent text-gray-600 hover:bg-gray-100'
              }`}
            >
              <div className="font-medium">{opt.label}</div>
              <div className="text-gray-500">{opt.hint}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
