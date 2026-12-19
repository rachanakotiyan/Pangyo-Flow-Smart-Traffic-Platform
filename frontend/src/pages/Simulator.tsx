import { useState } from "react";
import Layout from "../components/Layout";
import Card, { btn, ErrorBox } from "../components/Card";
import ScenarioPicker from "../components/ScenarioPicker";
import {
  predict, errorMessage, LEVEL_STYLE, type Scenario, type PredictResult,
} from "../api";

type Inputs = { vehicles: number; speed: number; delay: number };

export default function Simulator() {
  const [scenario, setScenario] = useState<Scenario>({ LINK_ID: 1, lane: 2, day: 3, minute: 540 });
  const [base, setBase] = useState<PredictResult | null>(null);
  const [whatIf, setWhatIf] = useState<PredictResult | null>(null);
  const [inputs, setInputs] = useState<Inputs>({ vehicles: 0, speed: 0, delay: 0 });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    setError("");
    setWhatIf(null);
    try {
      const r = await predict(scenario);
      setBase(r);
      setInputs({
        vehicles: r.current.vehicles,
        speed: Math.round(r.current.speed),
        delay: Math.round(r.current.queue_delay),
      });
    } catch (e) {
      setBase(null);
      setError(errorMessage(e));
    }
    setLoading(false);
  };

  const simulate = async () => {
    setLoading(true);
    setError("");
    try {
      setWhatIf(await predict(scenario, {
        vehicles: inputs.vehicles,
        speed_arith: inputs.speed,
        queue_delay: inputs.delay,
      }));
    } catch (e) {
      setError(errorMessage(e));
    }
    setLoading(false);
  };

  const slider = (label: string, key: keyof Inputs, max: number) => (
    <div>
      <label className="font-semibold">{label}: {inputs[key]}</label>
      <input
        type="range" min={0} max={max} value={inputs[key]} className="w-full mt-3"
        onChange={(e) => setInputs({ ...inputs, [key]: Number(e.target.value) })}
      />
    </div>
  );

  return (
    <Layout>
      <div className="grid grid-cols-[1fr_2fr] gap-6">
        <Card title="Scenario">
          <ScenarioPicker value={scenario} onChange={setScenario} />
          <button className={`${btn} w-full mt-8`} onClick={load} disabled={loading}>
            1. Load this moment
          </button>

          {base && (
            <div className="space-y-5 mt-8 pt-6 border-t border-gray-100">
              <h3 className="font-bold">2. Change the current reading</h3>
              {slider("Vehicles per 5 min", "vehicles", 800)}
              {slider("Speed (km/h)", "speed", 220)}
              {slider("Queue delay (seconds)", "delay", 600)}
              <button className={`${btn} w-full`} onClick={simulate} disabled={loading}>
                Run Simulation
              </button>
            </div>
          )}
        </Card>

        <div className="space-y-6">
          {error && <ErrorBox message={error} />}
          {!base && !error && (
            <Card>
              <p className="text-gray-500">
                Load a moment, then change the current vehicle count, speed or
                queue delay and see how the forecast responds.
              </p>
            </Card>
          )}

          {base && (
            <Card title="Forecast: original vs what-if">
              <table className="w-full text-left">
                <thead className="text-gray-500 text-sm">
                  <tr>
                    <th className="pb-2">In</th>
                    <th>Speed (km/h)</th>
                    <th>Queue delay (s)</th>
                    <th>Congestion chance</th>
                  </tr>
                </thead>
                <tbody>
                  {base.forecast.map((h, i) => {
                    const w = whatIf?.forecast[i];
                    return (
                      <tr key={h.minutes} className="border-t border-gray-100">
                        <td className="py-3 font-semibold">{h.minutes} min</td>
                        <td>{h.speed}{w && <Delta a={h.speed} b={w.speed} />}</td>
                        <td>{h.queue_delay}{w && <Delta a={h.queue_delay} b={w.queue_delay} />}</td>
                        <td>
                          {Math.round(h.congestion_prob * 100)}%
                          {w && <Delta a={h.congestion_prob * 100} b={w.congestion_prob * 100} unit="%" />}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="flex items-center gap-4 mt-6">
                <span>Risk index (15 min):</span>
                <b>{base.risk_index_15}</b>
                {whatIf && (
                  <>
                    <span>to</span>
                    <b>{whatIf.risk_index_15}</b>
                    <span className={`px-3 py-1 rounded-full text-sm ${LEVEL_STYLE[whatIf.risk_level]}`}>
                      {whatIf.risk_level}
                    </span>
                  </>
                )}
              </div>
              <p className="text-gray-500 text-sm mt-4">
                The what-if changes only the current reading. The lane's recent
                history stays real, so the models pull the forecast back toward
                it. Big changes show up as a small shift, which is expected.
              </p>
            </Card>
          )}
        </div>
      </div>
    </Layout>
  );
}

function Delta({ a, b, unit = "" }: { a: number; b: number; unit?: string }) {
  const d = b - a;
  if (Math.abs(d) < 0.05) return <span className="text-gray-400 ml-2">no change</span>;
  return (
    <span className={`ml-2 text-sm ${d > 0 ? "text-red-500" : "text-green-600"}`}>
      {d > 0 ? "+" : ""}{d.toFixed(1)}{unit}
    </span>
  );
}
