import { useMeetZoneStore } from '../../context/MeetZoneContext';
import type { AppMode } from '../../lib/types';

const modes: { value: AppMode; label: string; hint: string }[] = [
  { value: 'local', label: 'Local Area', hint: 'Find overlap within driving range' },
  { value: 'matchmaker', label: 'Find a City', hint: 'Rank cities for a group trip' },
];

export function ModeToggle() {
  const mode = useMeetZoneStore((s) => s.mode);
  const setMode = useMeetZoneStore((s) => s.setMode);

  return (
    <div>
      <div className="grid grid-cols-2 gap-1 bg-gray-100 p-1 rounded-lg">
        {modes.map((m) => (
          <button
            key={m.value}
            onClick={() => setMode(m.value)}
            className={`py-2 px-3 text-xs font-medium rounded-md transition-colors ${
              mode === m.value
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
            title={m.hint}
          >
            {m.label}
          </button>
        ))}
      </div>
    </div>
  );
}
