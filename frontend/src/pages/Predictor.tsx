import { useState } from "react";
import Card, { EmptyState, ErrorBox, LoadingState } from "../components/Card";
import ForecastChart from "../components/ForecastChart";
import Layout from "../components/Layout";
import ScenarioPicker from "../components/ScenarioPicker";
import StatCard from "../components/StatCard";
import {
  dayLabel,
  errorMessage,
  fmtTime,
  predict,
  type PredictResult,
  type Scenario,
} from "../api";

export default function Predictor() {
  const [scenario, setScenario] = useState<Scenario>({
    LINK_ID: 1,
    lane: 2,
    day: 3,
    minute: 540,
  });
  const [result, setResult] = useState<PredictResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setLoading(true);
    setError("");
    try {
      setResult(await predict(scenario));
    } catch (cause) {
      setResult(null);
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  };

  const speedData = result?.forecast.map((item) => ({
    horizon: `+${item.minutes} min`,
    predicted: item.speed,
    actual: item.actual_speed,
  })) ?? [];
  const delayData = result?.forecast.map((item) => ({
    horizon: `+${item.minutes} min`,
    predicted: item.queue_delay,
    actual: item.actual_queue_delay,
  })) ?? [];

  return (
    <Layout>
      <div className="page-stack">
        <div className="section-grid">
          <Card
            title="Select a historical moment"
            subtitle="Choose a segment, lane, and timestamp from the dataset."
            className="span-4"
          >
            <ScenarioPicker
              value={scenario}
              onChange={(next) => {
                setScenario(next);
                setResult(null);
                setError("");
              }}
            />
            <div className="lane-strip mt-5" aria-label="Select lane">
              {Array.from({ length: 6 }, (_, index) => index + 1).map((lane) => (
                <button
                  type="button"
                  key={lane}
                  className="lane-button"
                  aria-pressed={scenario.lane === lane}
                  onClick={() => {
                    setScenario({ ...scenario, lane });
                    setResult(null);
                    setError("");
                  }}
                >
                  L{lane}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="button-primary w-full mt-5"
              onClick={run}
              disabled={loading}
            >
              {loading ? "Reading segment…" : "Load lane conditions"}
            </button>
          </Card>

          <div className="span-8 page-stack">
            {error && <ErrorBox message={error} />}
            {loading && <Card><LoadingState label="Reading this lane's historical record and forecasts…" /></Card>}
            {!result && !loading && !error && (
              <Card title="Lane-level analysis">
                <EmptyState>
                  Select a segment and lane to review its recorded conditions and
                  four forecast horizons. No live traffic feed is connected.
                </EmptyState>
              </Card>
            )}
            {result && !loading && (
              <>
                <Card
                  title={`Link ${result.scenario.LINK_ID} · Lane ${result.scenario.lane}`}
                  subtitle={`${dayLabel(result.scenario.day)} · ${fmtTime(result.scenario.minute)} · historical observation`}
                  action={<span className="status-badge risk-low">Recorded sample</span>}
                >
                  <section className="section-grid" aria-label="Observed lane conditions">
                    <div className="span-3">
                      <StatCard title="Observed speed" value={`${result.current.speed.toFixed(1)} km/h`} />
                    </div>
                    <div className="span-3">
                      <StatCard title="Queue delay" value={`${result.current.queue_delay.toFixed(1)} s`} />
                    </div>
                    <div className="span-3">
                      <StatCard title="Occupancy" value={`${(result.current.occupancy * 100).toFixed(1)}%`} />
                    </div>
                    <div className="span-3">
                      <StatCard title="Proxy risk index" value={`${result.risk_index_15.toFixed(1)} / 10`} />
                    </div>
                  </section>
                </Card>

                <Card
                  title="Forecast horizons"
                  subtitle="Predictions are compared with subsequent readings where the dataset contains them."
                >
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Ahead</th>
                          <th>Predicted speed</th>
                          <th>Actual speed</th>
                          <th>Predicted delay</th>
                          <th>Actual delay</th>
                          <th>Congestion probability</th>
                        </tr>
                      </thead>
                      <tbody>
                        {result.forecast.map((item) => (
                          <tr key={item.minutes}>
                            <td className="numeric">{item.minutes} min</td>
                            <td className="numeric">{item.speed.toFixed(1)} km/h</td>
                            <td className="numeric">{item.actual_speed == null ? "—" : `${item.actual_speed.toFixed(1)} km/h`}</td>
                            <td className="numeric">{item.queue_delay.toFixed(1)} s</td>
                            <td className="numeric">{item.actual_queue_delay == null ? "—" : `${item.actual_queue_delay.toFixed(1)} s`}</td>
                            <td className="numeric">{(item.congestion_prob * 100).toFixed(1)}%</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>
                <section className="section-grid">
                  <div className="span-6">
                    <ForecastChart
                      title="Speed forecast"
                      unit="km/h"
                      data={speedData}
                    />
                  </div>
                  <div className="span-6">
                    <ForecastChart
                      title="Queue-delay forecast"
                      unit="seconds"
                      data={delayData}
                    />
                  </div>
                </section>
                <p className="notice notice-warm">
                  Congestion is a proxy classification based on speed relative
                  to this lane's normal speed. It is not a recorded incident.
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
