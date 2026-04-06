import { useMeetZoneStore } from '../../context/MeetZoneContext';

export function TimeSlider() {
  const baseMinutes = useMeetZoneStore((s) => s.settings.baseMinutes);
  const setBaseMinutes = useMeetZoneStore((s) => s.setBaseMinutes);

  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <label className="text-sm font-medium text-gray-700">Max Commute</label>
        <span className="text-sm font-semibold text-emerald-600">{baseMinutes} min</span>
      </div>
      <input
        type="range"
        min={5}
        max={45}
        step={5}
        value={baseMinutes}
        onChange={(e) => setBaseMinutes(Number(e.target.value))}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
      />
      <div className="flex justify-between text-xs text-gray-400 mt-1">
        <span>5 min</span>
        <span>45 min</span>
      </div>
    </div>
  );
}
