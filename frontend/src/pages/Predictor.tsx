import { useState } from "react";
import Layout from "../components/Layout";
import Card, { btn, ErrorBox } from "../components/Card";
import ScenarioPicker from "../components/ScenarioPicker";
import {
  predict, errorMessage, dayLabel, fmtTime, LEVEL_STYLE,
  type Scenario, type PredictResult,
} from "../api";

export default function Predictor() {
  const [scenario, setScenario] = useState<Scenario>({ LINK_ID: 1, lane: 2, day: 3, minute: 540 });
  const [result, setResult] = useState<PredictResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setLoading(true);
    setError("");
    try {
      setResult(await predict(scenario));
    } catch (e) {
      setResult(null);
      setError(errorMessage(e));
    }
    setLoading(false);
  };

  return (
    <Layout>
      <div className="grid grid-cols-[1fr_2fr] gap-6">
        <Card title="Scenario">
          <ScenarioPicker value={scenario} onChange={setScenario} />
          <button className={`${btn} w-full mt-8`} onClick={run} disabled={loading}>
            {loading ? "Predicting..." : "Run AI Prediction"}
          </button>
        </Card>

        <div className="space-y-6">
          {error && <ErrorBox message={error} />}

          {!result && !error && (
            <Card>
              <p className="text-gray-500">
                Pick a link, lane and time. The models read that lane's recent
                history and forecast the next hour.
              </p>
            </Card>
          )}

          {result && (
            <>
              <Card title={`Now: Link ${result.scenario.LINK_ID}, Lane ${result.scenario.lane}, ${dayLabel(result.scenario.day)} ${fmtTime(result.scenario.minute)}`}>
                <div className="grid grid-cols-4 gap-4">
                  <Stat label="Speed" value={`${result.current.speed} km/h`} />
                  <Stat label="Vehicles / 5 min" value={`${result.current.vehicles}`} />
                  <Stat label="Queue delay" value={`${result.current.queue_delay} s`} />
                  <Stat label="Normal speed" value={`${result.current.free_flow_speed} km/h`} />
                </div>
              </Card>

              <Card title="Forecast">
                <table className="w-full text-left">
                  <thead className="text-gray-500 text-sm">
                    <tr>
                      <th className="pb-2">In</th>
                      <th>Speed (km/h)</th>
                      <th>Actual</th>
                      <th>Queue delay (s)</th>
                      <th>Actual</th>
                      <th>Congestion</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.forecast.map((h) => (
                      <tr key={h.minutes} className="border-t border-gray-100">
                        <td className="py-3 font-semibold">{h.minutes} min</td>
                        <td>{h.speed}</td>
                        <td className="text-gray-500">{h.actual_speed ?? "-"}</td>
                        <td>{h.queue_delay}</td>
                        <td className="text-gray-500">{h.actual_queue_delay ?? "-"}</td>
                        <td>
                          <span className={`px-3 py-1 rounded-full text-sm ${h.congested ? LEVEL_STYLE.HIGH : LEVEL_STYLE.LOW}`}>
                            {h.congested ? "LIKELY" : "UNLIKELY"} ({Math.round(h.congestion_prob * 100)}%)
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="text-gray-500 text-sm mt-4">
                  "Actual" is what the dataset recorded afterwards, so you can
                  judge each forecast. Congestion means speed below 60% of this
                  lane's normal speed.
                </p>
              </Card>

              <Card title="Risk index (15 min ahead)">
                <div className="flex items-center gap-4">
                  <span className="text-4xl font-bold">{result.risk_index_15} / 10</span>
                  <span className={`px-4 py-1 rounded-full font-semibold ${LEVEL_STYLE[result.risk_level]}`}>
                    {result.risk_level}
                  </span>
                </div>
              </Card>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-[#F7F7F9] rounded-2xl p-4">
      <p className="text-gray-500 text-sm">{label}</p>
      <p className="text-xl font-bold mt-1">{value}</p>
    </div>
  );
}
