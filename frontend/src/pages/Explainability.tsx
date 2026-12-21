import { useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer,
} from "recharts";
import Layout from "../components/Layout";
import Card, { btn, ErrorBox } from "../components/Card";
import ScenarioPicker from "../components/ScenarioPicker";
import {
  explain, errorMessage, type Scenario, type ExplainResult, type ExplainTarget,
} from "../api";

const TARGETS: { value: ExplainTarget; label: string }[] = [
  { value: "speed_15min", label: "Speed in 15 min" },
  { value: "delay_15min", label: "Queue delay in 15 min" },
  { value: "risk_index_15min", label: "Risk index in 15 min" },
  { value: "congestion_15min", label: "Congestion in 15 min" },
];

export default function Explainability() {
  const [scenario, setScenario] = useState<Scenario>({ LINK_ID: 1, lane: 2, day: 3, minute: 540 });
  const [target, setTarget] = useState<ExplainTarget>("speed_15min");
  const [result, setResult] = useState<ExplainResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setLoading(true);
    setError("");
    try {
      setResult(await explain(scenario, target));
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
          <div className="mb-5">
            <label className="font-semibold">Explain</label>
            <select
              className="w-full mt-2 border border-gray-200 p-3 rounded-2xl bg-white"
              value={target}
              onChange={(e) => setTarget(e.target.value as ExplainTarget)}
            >
              {TARGETS.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
          <ScenarioPicker value={scenario} onChange={setScenario} />
          <button className={`${btn} w-full mt-8`} onClick={run} disabled={loading}>
            {loading ? "Explaining..." : "Generate Explanation"}
          </button>
        </Card>

        <div className="space-y-6">
          {error && <ErrorBox message={error} />}
          {!result && !error && (
            <Card>
              <p className="text-gray-500">
                Shows how much each group of inputs pushed one prediction above
                or below the model's average (SHAP values).
              </p>
            </Card>
          )}
          {result && (
            <>
              <Card title={`What drove this prediction (${result.unit})`}>
                <ResponsiveContainer width="100%" height={340}>
                  <BarChart data={result.importance} layout="vertical" margin={{ left: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis type="category" dataKey="feature" width={150} />
                    <Tooltip />
                    <Bar dataKey="importance">
                      {result.importance.map((d) => (
                        <Cell key={d.feature} fill={d.importance >= 0 ? "#5A5595" : "#f87171"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
                <p className="text-gray-500 text-sm mt-2">
                  Purple pushed the prediction up, red pushed it down.
                </p>
              </Card>
              <Card title="In words">
                <p className="mb-3">{result.summary}</p>
                <ul className="list-disc pl-5 space-y-1">
                  {result.drivers.map((d) => <li key={d}>{d}</li>)}
                </ul>
              </Card>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
