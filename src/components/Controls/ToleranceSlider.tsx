import { useMeetZoneStore } from '../../context/MeetZoneContext';

export function ToleranceSlider() {
  const toleranceMinutes = useMeetZoneStore((s) => s.settings.toleranceMinutes);
  const setToleranceMinutes = useMeetZoneStore((s) => s.setToleranceMinutes);

  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <label className="text-sm font-medium text-gray-700">Tolerance</label>
        <span className="text-sm font-semibold text-emerald-600">&plusmn;{toleranceMinutes} min</span>
      </div>
      <input
        type="range"
        min={0}
        max={15}
        step={1}
        value={toleranceMinutes}
        onChange={(e) => setToleranceMinutes(Number(e.target.value))}
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-emerald-600"
      />
      <div className="flex justify-between text-xs text-gray-400 mt-1">
        <span>0 (strict)</span>
        <span>15 (relaxed)</span>
      </div>
    </div>
  );
}
