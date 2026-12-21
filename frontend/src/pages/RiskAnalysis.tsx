import { useState } from "react";
import Card, { EmptyState, ErrorBox, LoadingState, StatusBadge } from "../components/Card";
import Layout from "../components/Layout";
import ScenarioPicker from "../components/ScenarioPicker";
import StatCard from "../components/StatCard";
import {
  errorMessage,
  predict,
  riskAnalysis,
  type Current,
  type RiskResult,
  type Scenario,
} from "../api";

type LaneCondition = { lane: number; current: Current };

function riskTone(level: string) {
  return level === "LOW" ? "" : level === "MEDIUM" ? "medium" : "high";
}

export default function RiskAnalysis() {
  const [scenario, setScenario] = useState<Scenario>({
    LINK_ID: 19,
    lane: 1,
    day: 3,
    minute: 540,
  });
  const [result, setResult] = useState<RiskResult | null>(null);
  const [conditions, setConditions] = useState<LaneCondition[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setLoading(true);
    setError("");
    try {
      const [risk, laneResults] = await Promise.all([
        riskAnalysis(scenario),
        Promise.all(
          Array.from({ length: 6 }, (_, index) =>
            predict({ ...scenario, lane: index + 1 }),
          ),
        ),
      ]);
      setResult(risk);
      setConditions(laneResults.map((item, index) => ({
        lane: index + 1,
        current: item.current,
      })));
    } catch (cause) {
      setResult(null);
      setConditions([]);
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  };

  const rows = result?.lanes.map((lane) => {
    const current = conditions.find((item) => item.lane === lane.lane)?.current;
    return {
      ...lane,
      current,
      speedDrop: current
        ? Math.max(0, (1 - current.speed / current.free_flow_speed) * 100)
        : null,
    };
  }) ?? [];

  return (
    <Layout>
      <div className="page-stack">
        <p className="notice notice-warm">
          Risk and congestion are proxy indicators derived from traffic signals.
          They are not measured accident probabilities or verified incident records.
        </p>
        <div className="section-grid">
          <Card
            title="Analysis moment"
            subtitle="Select a segment and sample time. All six lanes are analyzed."
            className="span-4"
          >
            <ScenarioPicker
              value={scenario}
              onChange={(next) => {
                setScenario(next);
                setResult(null);
                setConditions([]);
                setError("");
              }}
              showLane={false}
            />
            <button
              type="button"
              className="button-primary w-full mt-5"
              onClick={run}
              disabled={loading}
            >
              {loading ? "Analyzing six lanes…" : "Analyze segment risk"}
            </button>
          </Card>

          <div className="span-8 page-stack">
            {error && <ErrorBox message={error} />}
            {loading && <Card><LoadingState label="Loading proxy risk and observed lane conditions…" /></Card>}
            {!result && !loading && !error && (
              <Card title="Lane-level risk distribution">
                <EmptyState>
                  Run an analysis to view the historical risk index and observed
                  conditions across six lanes of one segment.
                </EmptyState>
              </Card>
            )}
            {result && !loading && (
              <>
                <Card
                  title={`Link ${result.LINK_ID} · overall proxy risk`}
                  subtitle="Highest lane-level index at the selected historical moment."
                  action={<StatusBadge level={result.risk_level} />}
                >
                  <section className="section-grid">
                    <div className="span-4">
                      <StatCard title="Risk index" value={`${result.risk_index.toFixed(1)} / 10`} />
                    </div>
                    <div className="span-8">
                      <div className="metric-card h-full">
                        <p className="metric-label">Recommendation</p>
                        <p className="mt-3 text-sm leading-6">{result.recommendation}</p>
                        <p className="metric-note mt-2">
                          MEDIUM threshold {result.thresholds.risk_p90?.toFixed(2) ?? "—"} ·
                          HIGH threshold {result.thresholds.risk_p99?.toFixed(2) ?? "—"}
                        </p>
                      </div>
                    </div>
                  </section>
                </Card>

                <Card
                  title="Six-lane distribution"
                  subtitle="Risk index with the current observed speed, speed drop, occupancy, and queue delay."
                >
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Lane</th>
                          <th>Risk index</th>
                          <th>Level</th>
                          <th>Speed</th>
                          <th>Speed drop*</th>
                          <th>Occupancy</th>
                          <th>Queue delay</th>
                          <th>Congestion chance · 15 min</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((lane) => (
                          <tr key={lane.lane}>
                            <td className="numeric">Lane {lane.lane}</td>
                            <td>
                              <div className="flex items-center gap-2 min-w-[100px]">
                                <span className="numeric">{lane.risk_index.toFixed(1)}</span>
                                <div className="risk-track">
                                  <div
                                    className={`risk-track-fill ${riskTone(lane.risk_level)}`}
                                    style={{ width: `${Math.min(100, Math.max(0, lane.risk_index * 10))}%` }}
                                  />
                                </div>
                              </div>
                            </td>
                            <td><StatusBadge level={lane.risk_level} /></td>
                            <td className="numeric">{lane.active ? `${lane.speed.toFixed(1)} km/h` : "No traffic"}</td>
                            <td className="numeric">{lane.active && lane.speedDrop != null ? `${lane.speedDrop.toFixed(1)}%` : "—"}</td>
                            <td className="numeric">{lane.active && lane.current ? `${(lane.current.occupancy * 100).toFixed(1)}%` : "—"}</td>
                            <td className="numeric">{lane.active && lane.current ? `${lane.current.queue_delay.toFixed(1)} s` : "—"}</td>
                            <td className="numeric">{lane.active ? `${(lane.congestion_prob_15 * 100).toFixed(1)}%` : "—"}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="panel-subtitle mt-3">
                    *Speed drop is derived from the observed speed and the model's lane-specific free-flow reference.
                    Speed dispersion contributes to the proxy index but is not exposed as a separate lane value.
                  </p>
                </Card>

                <Card title="Proxy hazards" subtitle="Flags generated from available speed and forecast signals.">
                  <ul className="space-y-2 text-sm leading-6">
                    {result.hazards.map((hazard) => <li key={hazard}>{hazard}</li>)}
                  </ul>
                  <p className="notice mt-4">{result.note}</p>
                </Card>
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
