import { useState } from "react";
import Card, { EmptyState, ErrorBox, LoadingState } from "../components/Card";
import ForecastChart from "../components/ForecastChart";
import Layout from "../components/Layout";
import ScenarioPicker from "../components/ScenarioPicker";
import StatCard from "../components/StatCard";
import {
  errorMessage,
  forecast,
  getMeta,
  type ForecastResult,
  type MetaResult,
  type Scenario,
} from "../api";

type HorizonFilter = "all" | 5 | 15 | 30 | 60;

export default function Forecasts() {
  const [scenario, setScenario] = useState<Scenario>({
    LINK_ID: 1,
    lane: 2,
    day: 3,
    minute: 480,
  });
  const [horizon, setHorizon] = useState<HorizonFilter>("all");
  const [result, setResult] = useState<ForecastResult | null>(null);
  const [meta, setMeta] = useState<MetaResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setLoading(true);
    setError("");
    try {
      const [nextForecast, nextMeta] = await Promise.all([forecast(scenario), getMeta()]);
      setResult(nextForecast);
      setMeta(nextMeta);
    } catch (cause) {
      setResult(null);
      setMeta(null);
      setError(errorMessage(cause));
    } finally {
      setLoading(false);
    }
  };

  const selectedForecast = result?.forecast.filter(
    (item) => horizon === "all" || item.minutes === horizon,
  ) ?? [];
  const speedData = selectedForecast.map((item) => ({
    horizon: `+${item.minutes} min`,
    predicted: item.speed,
    actual: item.actual_speed,
  }));
  const delayData = selectedForecast.map((item) => ({
    horizon: `+${item.minutes} min`,
    predicted: item.queue_delay,
    actual: item.actual_queue_delay,
  }));

  return (
    <Layout>
      <div className="page-stack">
        <div className="section-grid">
          <Card
            title="Forecast setup"
            subtitle="Choose the road segment and historical time to evaluate."
            className="span-4"
          >
            <ScenarioPicker
              value={scenario}
              onChange={(next) => {
                setScenario(next);
                setResult(null);
                setMeta(null);
                setError("");
              }}
            />
            <div className="mt-5">
              <label className="field-label" htmlFor="forecast-horizon">Horizon to inspect</label>
              <select
                id="forecast-horizon"
                className="field-control"
                value={horizon}
                onChange={(event) => {
                  const value = event.target.value;
                  setHorizon(value === "all" ? "all" : Number(value) as HorizonFilter);
                }}
              >
                <option value="all">All horizons</option>
                <option value={5}>5 minutes</option>
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes</option>
                <option value={60}>60 minutes</option>
              </select>
            </div>
            <button
              type="button"
              className="button-primary w-full mt-5"
              onClick={run}
              disabled={loading}
            >
              {loading ? "Generating forecast…" : "Generate forecast"}
            </button>
          </Card>

          <div className="span-8 page-stack">
            {error && <ErrorBox message={error} />}
            {loading && <Card><LoadingState label="Generating predictions from the selected lane history…" /></Card>}
            {!result && !loading && !error && (
              <Card title="Forecast comparison">
                <EmptyState>
                  Run a forecast to compare model output with later recorded speed
                  and queue-delay readings.
                </EmptyState>
              </Card>
            )}
            {result && meta && !loading && (
              <>
                <section className="section-grid">
                  <div className="span-4">
                    <StatCard
                      title="Speed MAE · 15 min test"
                      value={`${meta.metrics.speed_15min.model_mae.toFixed(2)} km/h`}
                      note={`Last-value baseline ${meta.metrics.speed_15min.baseline_mae.toFixed(2)} · typical ${meta.metrics.speed_15min.seasonal_mae.toFixed(2)}`}
                    />
                  </div>
                  <div className="span-4">
                    <StatCard
                      title="Delay MAE · 15 min test"
                      value={`${meta.metrics.delay_15min.model_mae.toFixed(1)} s`}
                      note={`Last-value baseline ${meta.metrics.delay_15min.baseline_mae.toFixed(1)} · typical ${meta.metrics.delay_15min.seasonal_mae.toFixed(1)}`}
                    />
                  </div>
                  <div className="span-4">
                    <StatCard
                      title="Congestion F1 · 15 min test"
                      value={meta.metrics.congestion_15min.model_f1.toFixed(2)}
                      note={`Last-value baseline ${meta.metrics.congestion_15min.baseline_f1.toFixed(2)}`}
                    />
                  </div>
                </section>

                <Card
                  title={`Forecast · Link ${result.scenario.LINK_ID}, Lane ${result.scenario.lane}`}
                  subtitle={`Showing ${horizon === "all" ? "all four" : `${horizon}-minute`} horizon${horizon === "all" || horizon === 5 ? "s" : ""}. Actual values are shown only when available in the sample.`}
                >
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr><th>Horizon</th><th>Predicted speed</th><th>Actual speed</th><th>Predicted delay</th><th>Actual delay</th></tr>
                      </thead>
                      <tbody>
                        {selectedForecast.map((item) => (
                          <tr key={item.minutes}>
                            <td className="numeric">+{item.minutes} min</td>
                            <td className="numeric">{item.speed.toFixed(1)} km/h</td>
                            <td className="numeric">{item.actual_speed == null ? "—" : `${item.actual_speed.toFixed(1)} km/h`}</td>
                            <td className="numeric">{item.queue_delay.toFixed(1)} s</td>
                            <td className="numeric">{item.actual_queue_delay == null ? "—" : `${item.actual_queue_delay.toFixed(1)} s`}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>

                <section className="section-grid">
                  <div className="span-6">
                    <ForecastChart title="Speed · predicted vs actual" unit="km/h" data={speedData} />
                  </div>
                  <div className="span-6">
                    <ForecastChart title="Queue delay · predicted vs actual" unit="seconds" data={delayData} />
                  </div>
                </section>
                <p className="notice notice-warm">
                  Test metrics use held-out historical days. Model scores are a
                  demonstration on this dataset, not verified real-world traffic performance.
                </p>
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
