import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Card, { EmptyState, ErrorBox, LoadingState } from "../components/Card";
import Layout from "../components/Layout";
import ScenarioPicker from "../components/ScenarioPicker";
import StatCard from "../components/StatCard";
import {
  errorMessage,
  explain,
  type ExplainResult,
  type ExplainTarget,
  type Scenario,
} from "../api";

const TARGETS: { value: ExplainTarget; label: string }[] = [
  { value: "speed_15min", label: "Speed · 15 min" },
  { value: "delay_15min", label: "Queue delay · 15 min" },
  { value: "risk_index_15min", label: "Risk index · 15 min" },
  { value: "congestion_15min", label: "Congestion · 15 min" },
];

export default function Explainability() {
  const [scenario, setScenario] = useState<Scenario>({
    LINK_ID: 1,
    lane: 2,
    day: 3,
    minute: 540,
  });
  const [target, setTarget] = useState<ExplainTarget>("speed_15min");
  const [result, setResult] = useState<ExplainResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setLoading(true);
    setError("");
    try {
      setResult(await explain(scenario, target));
    } catch (cause) {
      setResult(null);
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="page-stack">
        <p className="notice">
          Grouped SHAP contributions describe how input feature groups move the
          model output relative to its baseline. They explain model behavior,
          not causal traffic effects.
        </p>
        <div className="section-grid">
          <Card
            title="Prediction setup"
            subtitle="Select one segment, lane, timestamp, and supported 15-minute output."
            className="span-4"
          >
            <div className="mb-4">
              <label className="field-label" htmlFor="explain-target">Output to explain</label>
              <select
                id="explain-target"
                className="field-control"
                value={target}
                onChange={(event) => {
                  setTarget(event.target.value as ExplainTarget);
                  setResult(null);
                  setError("");
                }}
              >
                {TARGETS.map((item) => (
                  <option key={item.value} value={item.value}>{item.label}</option>
                ))}
              </select>
            </div>
            <ScenarioPicker
              value={scenario}
              onChange={(next) => {
                setScenario(next);
                setResult(null);
                setError("");
              }}
            />
            <button
              type="button"
              className="button-primary w-full mt-5"
              onClick={run}
              disabled={loading}
            >
              {loading ? "Calculating contributions…" : "Explain prediction"}
            </button>
          </Card>

          <div className="span-8 page-stack">
            {error && <ErrorBox message={error} />}
            {loading && <Card><LoadingState label="Calculating grouped model contributions…" /></Card>}
            {!result && !loading && !error && (
              <Card title="Feature contribution analysis">
                <EmptyState>
                  Generate an explanation to inspect which feature groups raised
                  or lowered the selected model output.
                </EmptyState>
              </Card>
            )}
            {result && !loading && (
              <>
                <section className="section-grid">
                  <div className="span-6">
                    <StatCard title="Model baseline" value={`${result.base_value.toFixed(2)} ${result.unit}`} />
                  </div>
                  <div className="span-6">
                    <StatCard title="Selected prediction" value={`${result.prediction.toFixed(2)} ${result.unit}`} />
                  </div>
                </section>

                <Card
                  title="Grouped feature contributions"
                  subtitle={`Contribution to ${result.target} · ${result.unit}`}
                >
                  <div className="chart-legend mb-2">
                    <span className="legend-item">
                      <span className="legend-swatch" />
                      Raised prediction
                    </span>
                    <span className="legend-item">
                      <span className="legend-swatch actual" />
                      Lowered prediction
                    </span>
                  </div>
                  <div className="chart-frame" style={{ height: 350 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={result.importance}
                        layout="vertical"
                        margin={{ top: 4, right: 24, bottom: 4, left: 16 }}
                      >
                        <CartesianGrid horizontal={false} stroke="#e8e5dc" />
                        <XAxis
                          type="number"
                          tick={{ fill: "#77776c", fontSize: 10 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          type="category"
                          dataKey="feature"
                          width={142}
                          tick={{ fill: "#555b52", fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <ReferenceLine x={0} stroke="#a9a79c" />
                        <Tooltip
                          formatter={(value) => [`${Number(value).toFixed(3)} ${result.unit}`, "Contribution"]}
                          contentStyle={{ borderColor: "#dddad0", borderRadius: 6, fontSize: 11 }}
                        />
                        <Bar dataKey="importance" name="Contribution" barSize={17} radius={[0, 3, 3, 0]}>
                          {result.importance.map((item) => (
                            <Cell
                              key={item.feature}
                              fill={item.importance >= 0 ? "#77836a" : "#c77b55"}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                <Card title="Interpretation" subtitle="Contribution groups are the model's attribution, not proof of cause.">
                  <p className="text-sm leading-6">{result.summary}</p>
                  {result.drivers.length > 0 && (
                    <ul className="mt-4 space-y-2 text-sm leading-6">
                      {result.drivers.map((driver) => <li key={driver}>{driver}</li>)}
                    </ul>
                  )}
                  {result.drivers.length === 0 && (
                    <p className="panel-subtitle mt-3">No individual group exceeded the display threshold.</p>
                  )}
                </Card>
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
