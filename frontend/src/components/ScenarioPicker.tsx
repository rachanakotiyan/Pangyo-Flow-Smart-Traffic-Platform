import { dayLabel, fmtTime, type Scenario } from "../api";

type Props = {
  value: Scenario;
  onChange: (scenario: Scenario) => void;
  showLane?: boolean;
};

export default function ScenarioPicker({
  value,
  onChange,
  showLane = true,
}: Props) {
  const set = (patch: Partial<Scenario>) => {
    const next = { ...value, ...patch };
    if (next.day === 1 && next.minute < 60) next.minute = 60;
    onChange(next);
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="field-label" htmlFor="scenario-link">Road segment</label>
        <select
          id="scenario-link"
          className="field-control"
          value={value.LINK_ID}
          onChange={(event) => set({ LINK_ID: Number(event.target.value) })}
        >
          {Array.from({ length: 66 }, (_, index) => (
            <option key={index + 1} value={index + 1}>Link {index + 1}</option>
          ))}
        </select>
      </div>

      {showLane && (
        <div>
          <label className="field-label" htmlFor="scenario-lane">Lane</label>
          <select
            id="scenario-lane"
            className="field-control"
            value={value.lane}
            onChange={(event) => set({ lane: Number(event.target.value) })}
          >
            {Array.from({ length: 6 }, (_, index) => (
              <option key={index + 1} value={index + 1}>Lane {index + 1}</option>
            ))}
          </select>
        </div>
      )}

      <div>
        <label className="field-label" htmlFor="scenario-day">Dataset day</label>
        <select
          id="scenario-day"
          className="field-control"
          value={value.day}
          onChange={(event) => set({ day: Number(event.target.value) })}
        >
          {Array.from({ length: 14 }, (_, index) => (
            <option key={index + 1} value={index + 1}>{dayLabel(index + 1)}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="field-label flex items-center justify-between" htmlFor="scenario-time">
          <span>Time in sample</span>
          <span className="numeric">{fmtTime(value.minute)}</span>
        </label>
        <input
          id="scenario-time"
          type="range"
          min={value.day === 1 ? 60 : 0}
          max={1435}
          step={5}
          value={value.minute}
          onChange={(event) => set({ minute: Number(event.target.value) })}
          className="range-control"
        />
        <div className="flex justify-between mt-1 text-[10px] text-[#77776C] numeric">
          <span>{value.day === 1 ? "01:00" : "00:00"}</span>
          <span>23:55</span>
        </div>
      </div>
    </div>
  );
}
