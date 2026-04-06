import { useMeetZoneStore } from '../../context/MeetZoneContext';
import type { TravelProfile } from '../../lib/types';

const modes: { value: TravelProfile; label: string; icon: string }[] = [
  { value: 'driving', label: 'Drive', icon: '🚗' },
  { value: 'cycling', label: 'Bike', icon: '🚲' },
  { value: 'walking', label: 'Walk', icon: '🚶' },
];

export function TravelModeToggle() {
  const travelMode = useMeetZoneStore((s) => s.settings.travelMode);
  const setTravelMode = useMeetZoneStore((s) => s.setTravelMode);

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">Travel Mode</label>
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
        {modes.map((mode) => (
          <button
            key={mode.value}
            onClick={() => setTravelMode(mode.value)}
            className={`flex-1 py-1.5 px-2 text-xs font-medium rounded-md transition-colors ${
              travelMode === mode.value
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <span className="mr-1">{mode.icon}</span>
            {mode.label}
          </button>
        ))}
      </div>
    </div>
  );
}
