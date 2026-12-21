import { useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Card, { EmptyState, ErrorBox, LoadingState, StatusBadge } from "../components/Card";
import Layout from "../components/Layout";
import ScenarioPicker from "../components/ScenarioPicker";
import StatCard from "../components/StatCard";
import {
  errorMessage,
  predict,
  type PredictResult,
  type Scenario,
} from "../api";

type Inputs = { vehicles: number; speed: number; delay: number };

export default function Simulator() {
  const [scenario, setScenario] = useState<Scenario>({
    LINK_ID: 1,
    lane: 2,
    day: 3,
    minute: 540,
  });
  const [baseline, setBaseline] = useState<PredictResult | null>(null);
  const [modified, setModified] = useState<PredictResult | null>(null);
  const [inputs, setInputs] = useState<Inputs>({ vehicles: 0, speed: 0, delay: 0 });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    setModified(null);
    try {
      const result = await predict(scenario);
      setBaseline(result);
      setInputs({
        vehicles: result.current.vehicles,
        speed: Math.round(result.current.speed),
        delay: Math.round(result.current.queue_delay),
      });
    } catch (cause) {
      setBaseline(null);
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  };

  const runScenario = async () => {
    setLoading(true);
    setError("");
    try {
      setModified(await predict(scenario, {
        vehicles: inputs.vehicles,
        speed_arith: inputs.speed,
        queue_delay: inputs.delay,
      }));
    } catch (cause) {
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  };

  const updateInputs = (patch: Partial<Inputs>) => {
    setInputs((previous) => ({ ...previous, ...patch }));
    setModified(null);
  };

  const speedData = baseline?.forecast.map((item, index) => ({
    horizon: `+${item.minutes} min`,
    baseline: item.speed,
    modified: modified?.forecast[index]?.speed ?? null,
    actual: item.actual_speed,
  })) ?? [];
  const delayData = baseline?.forecast.map((item, index) => ({
    horizon: `+${item.minutes} min`,
    baseline: item.queue_delay,
    modified: modified?.forecast[index]?.queue_delay ?? null,
    actual: item.actual_queue_delay,
  })) ?? [];
  const fifteenBaseline = baseline?.forecast.find((item) => item.minutes === 15);
  const fifteenModified = modified?.forecast.find((item) => item.minutes === 15);

  return (
    <Layout>
      <div className="page-stack">
        <p className="notice notice-warm">
          This what-if changes only the selected lane's current reading. Recent
          history and all other lanes remain unchanged; it is not a network-wide simulation.
        </p>
        <div className="section-grid">
          <Card
            title="Scenario inputs"
            subtitle="Choose a historical observation, then adjust supported fields."
            className="span-4"
          >
            <ScenarioPicker
              value={scenario}
              onChange={(next) => {
                setScenario(next);
                setBaseline(null);
                setModified(null);
              }}
            />
            <button
              type="button"
              className="button-secondary w-full mt-5"
              onClick={load}
              disabled={loading}
            >
              {loading && !baseline ? "Loading reading…" : "1 · Load baseline"}
            </button>

            {baseline && (
              <>
                <div className="my-5 border-t border-[#DDDAD0] pt-4">
                  <p className="eyebrow mb-3">Recorded values · read only</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="metric-card">
                      <p className="metric-label">Occupancy</p>
                      <p className="metric-value text-lg">{(baseline.current.occupancy * 100).toFixed(1)}%</p>
                    </div>
                    <div className="metric-card">
                      <p className="metric-label">Normal speed</p>
                      <p className="metric-value text-lg">{baseline.current.free_flow_speed.toFixed(1)} km/h</p>
                    </div>
                  </div>
                  <p className="panel-subtitle mt-3">
                    The API does not accept occupancy as an override. Vehicles,
                    speed, and queue delay are adjustable.
                  </p>
                </div>

                <div className="space-y-5">
                  <RangeField
                    label="Vehicles per 5 min"
                    value={inputs.vehicles}
                    max={800}
                    onChange={(value) => updateInputs({ vehicles: value })}
                  />
                  <RangeField
                    label="Speed"
                    unit="km/h"
                    value={inputs.speed}
                    max={220}
                    onChange={(value) => updateInputs({ speed: value })}
                  />
                  <RangeField
                    label="Queue delay"
                    unit="s"
                    value={inputs.delay}
                    max={600}
                    onChange={(value) => updateInputs({ delay: value })}
                  />
                  <button
                    type="button"
                    className="button-primary w-full"
                    onClick={runScenario}
                    disabled={loading}
                  >
                    {loading ? "Calculating…" : "2 · Run modified forecast"}
                  </button>
                </div>
              </>
            )}
          </Card>

          <div className="span-8 page-stack">
            {error && <ErrorBox message={error} />}
            {loading && !baseline && <Card><LoadingState label="Loading the historical baseline…" /></Card>}
            {!baseline && !loading && !error && (
              <Card title="Scenario comparison">
                <EmptyState>
                  Load a historical reading to compare the original model forecast
                  with an adjusted current-lane reading.
                </EmptyState>
              </Card>
            )}
            {baseline && (
              <>
                <Card
                  title={`Baseline · Link ${baseline.scenario.LINK_ID}, Lane ${baseline.scenario.lane}`}
                  subtitle={`Observed ${baseline.scenario.timestamp.replace("T", " ")} · source reading from the historical dataset`}
                  action={<span className="status-badge risk-low">Historical baseline</span>}
                >
                  <section className="section-grid">
                    <div className="span-4">
                      <StatCard title="Observed speed" value={`${baseline.current.speed.toFixed(1)} km/h`} />
                    </div>
                    <div className="span-4">
                      <StatCard title="Observed vehicles" value={String(baseline.current.vehicles)} />
                    </div>
                    <div className="span-4">
                      <StatCard title="Observed queue delay" value={`${baseline.current.queue_delay.toFixed(1)} s`} />
                    </div>
                  </section>
                </Card>

                {fifteenBaseline && fifteenModified && (
                  <section className="section-grid">
                    <div className="span-4">
                      <StatCard
                        title="Speed · 15 min"
                        value={`${fifteenModified.speed.toFixed(1)} km/h`}
                        note={`Baseline ${fifteenBaseline.speed.toFixed(1)} · change ${(fifteenModified.speed - fifteenBaseline.speed) > 0 ? "+" : ""}${(fifteenModified.speed - fifteenBaseline.speed).toFixed(1)} km/h`}
                      />
                    </div>
                    <div className="span-4">
                      <StatCard
                        title="Queue delay · 15 min"
                        value={`${fifteenModified.queue_delay.toFixed(1)} s`}
                        note={`Baseline ${fifteenBaseline.queue_delay.toFixed(1)} · change ${(fifteenModified.queue_delay - fifteenBaseline.queue_delay) > 0 ? "+" : ""}${(fifteenModified.queue_delay - fifteenBaseline.queue_delay).toFixed(1)} s`}
                      />
                    </div>
                    <div className="span-4">
                      <div className="metric-card h-full">
                        <p className="metric-label">Modified proxy risk · 15 min</p>
                        <div className="flex items-center gap-2 mt-3">
                          <span className="metric-value !mt-0">{modified?.risk_index_15.toFixed(1)} / 10</span>
                          {modified && <StatusBadge level={modified.risk_level} />}
                        </div>
                        <p className="metric-note">Baseline {baseline.risk_index_15.toFixed(1)} / 10</p>
                      </div>
                    </div>
                  </section>
                )}

                <section className="section-grid">
                  <div className="span-6">
                    <ScenarioChart
                      title="Speed · km/h"
                      data={speedData}
                    />
                  </div>
                  <div className="span-6">
                    <ScenarioChart
                      title="Queue delay · seconds"
                      data={delayData}
                    />
                  </div>
                </section>
                {!modified && (
                  <Card>
                    <EmptyState>
                      Adjust the current reading and run a modified forecast to
                      compare it with the baseline.
                    </EmptyState>
                  </Card>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}

function RangeField({
  label,
  value,
  max,
  unit = "",
  onChange,
}: {
  label: string;
  value: number;
  max: number;
  unit?: string;
  onChange: (value: number) => void;
}) {
  return (
    <div>
      <label className="field-label flex items-center justify-between">
        <span>{label}</span>
        <span className="numeric">{value} {unit}</span>
      </label>
      <input
        type="range"
        min={0}
        max={max}
        value={value}
        className="range-control"
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <div className="flex justify-between text-[10px] text-[#77776C] numeric">
        <span>0</span><span>{max} {unit}</span>
      </div>
    </div>
  );
}

function ScenarioChart({
  title,
  data,
}: {
  title: string;
  data: { horizon: string; baseline: number; modified: number | null; actual: number | null }[];
}) {
  return (
    <Card title={title} subtitle="Historical actual is shown only when available.">
      <div className="chart-legend mb-2">
        <span className="legend-item"><span className="legend-swatch" />Baseline</span>
        <span className="legend-item"><span className="legend-swatch" style={{ background: "#c77b55" }} />Modified</span>
        <span className="legend-item"><span className="legend-swatch actual" />Actual</span>
      </div>
      <div className="chart-frame chart-frame-short">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 12, bottom: 0, left: -15 }}>
            <CartesianGrid vertical={false} stroke="#e8e5dc" />
            <XAxis dataKey="horizon" tick={{ fill: "#77776c", fontSize: 9 }} axisLine={false} tickLine={false} />
            <YAxis domain={["auto", "auto"]} tick={{ fill: "#77776c", fontSize: 9 }} axisLine={false} tickLine={false} />
            <Tooltip
              formatter={(value, name) => [`${Number(value).toFixed(2)}`, String(name)]}
              contentStyle={{ borderColor: "#dddad0", borderRadius: 6, fontSize: 11 }}
            />
            <Line type="monotone" dataKey="baseline" name="Baseline" stroke="#53624b" strokeWidth={2} dot={{ r: 3 }} isAnimationActive={false} />
            <Line type="monotone" dataKey="modified" name="Modified" stroke="#c77b55" strokeWidth={2} dot={{ r: 3 }} connectNulls={false} isAnimationActive={false} />
            <Line type="monotone" dataKey="actual" name="Actual" stroke="#9a998f" strokeWidth={1.5} strokeDasharray="5 4" dot={{ r: 3 }} connectNulls={false} isAnimationActive={false} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
