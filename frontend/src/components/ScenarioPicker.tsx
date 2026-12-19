import { dayLabel, fmtTime, type Scenario } from "../api";

type Props = {
  value: Scenario;
  onChange: (s: Scenario) => void;
  showLane?: boolean;
};

const field = "w-full mt-2 border border-gray-200 p-3 rounded-2xl bg-white";

export default function ScenarioPicker({ value, onChange, showLane = true }: Props) {
  const set = (patch: Partial<Scenario>) => {
    const next = { ...value, ...patch };
    // Day 1 has no history before 01:00, so the lag features need a later time
    if (next.day === 1 && next.minute < 60) next.minute = 60;
    onChange(next);
  };

  return (
    <div className="space-y-5">
      <div>
        <label className="font-semibold">Road segment</label>
        <select
          className={field}
          value={value.LINK_ID}
          onChange={(e) => set({ LINK_ID: Number(e.target.value) })}
        >
          {Array.from({ length: 66 }, (_, i) => (
            <option key={i} value={i + 1}>Link {i + 1}</option>
          ))}
        </select>
      </div>

      {showLane && (
        <div>
          <label className="font-semibold">Lane</label>
          <select
            className={field}
            value={value.lane}
            onChange={(e) => set({ lane: Number(e.target.value) })}
          >
            {[1, 2, 3, 4, 5].map((l) => (
              <option key={l} value={l}>Lane {l}</option>
            ))}
            <option value={6}>Lane 6 (low use)</option>
          </select>
        </div>
      )}

      <div>
        <label className="font-semibold">Day</label>
        <select
          className={field}
          value={value.day}
          onChange={(e) => set({ day: Number(e.target.value) })}
        >
          {Array.from({ length: 14 }, (_, i) => (
            <option key={i} value={i + 1}>{dayLabel(i + 1)}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="font-semibold">Time: {fmtTime(value.minute)}</label>
        <input
          type="range"
          min={value.day === 1 ? 60 : 0}
          max={1435}
          step={5}
          value={value.minute}
          onChange={(e) => set({ minute: Number(e.target.value) })}
          className="w-full mt-3"
        />
      </div>
    </div>
  );
}
