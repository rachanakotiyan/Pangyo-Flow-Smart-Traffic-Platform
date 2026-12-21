import { useState } from "react";
import Layout from "../components/Layout";
import Card, { btn, ErrorBox } from "../components/Card";
import ScenarioPicker from "../components/ScenarioPicker";
import { riskAnalysis, errorMessage, LEVEL_STYLE, type Scenario, type RiskResult } from "../api";

const BAR: Record<string, string> = {
  LOW: "bg-green-400", MEDIUM: "bg-amber-400", HIGH: "bg-red-500",
};

export default function RiskAnalysis() {
  const [scenario, setScenario] = useState<Scenario>({ LINK_ID: 19, lane: 1, day: 3, minute: 540 });
  const [result, setResult] = useState<RiskResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setLoading(true);
    setError("");
    try {
      setResult(await riskAnalysis(scenario));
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
          <ScenarioPicker value={scenario} onChange={setScenario} showLane={false} />
          <button className={`${btn} w-full mt-8`} onClick={run} disabled={loading}>
            {loading ? "Analyzing..." : "Analyze Risk"}
          </button>
        </Card>

        <div className="space-y-6">
          {error && <ErrorBox message={error} />}
          {!result && !error && (
            <Card>
              <p className="text-gray-500">
                Checks all lanes of a link and reports the 15 minute risk index.
                Try Link 19 or 22, which are congested the most often.
              </p>
            </Card>
          )}
          {result && (
            <>
              <Card title={`Link ${result.LINK_ID} overall risk`}>
                <div className="flex items-center gap-4 mb-3">
                  <span className="text-4xl font-bold">{result.risk_index} / 10</span>
                  <span className={`px-4 py-1 rounded-full font-semibold ${LEVEL_STYLE[result.risk_level]}`}>
                    {result.risk_level}
                  </span>
                </div>
                <p>{result.recommendation}</p>
                <p className="text-gray-500 text-sm mt-3">
                  By risk index alone, MEDIUM is the top 10% and HIGH the top 1%
                  of this network's history ({result.thresholds.risk_p90} and {result.thresholds.risk_p99}).
                  {" "}{result.note}
                </p>
              </Card>

              <Card title="By lane">
                <div className="space-y-3">
                  {result.lanes.map((l) => (
                    <div key={l.lane} className="flex items-center gap-4">
                      <span className="w-16 font-semibold">Lane {l.lane}</span>
                      <div className="flex-1 bg-gray-100 rounded-full h-4">
                        <div
                          className={`h-4 rounded-full ${BAR[l.risk_level]}`}
                          style={{ width: l.active ? `${l.risk_index * 10}%` : "0%" }}
                        />
                      </div>
                      <span className="w-24 text-right">
                        {l.active ? `${l.risk_index} / 10` : "no traffic"}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card title="Detected hazards">
                <ul className="list-disc pl-5 space-y-1">
                  {result.hazards.map((h) => <li key={h}>{h}</li>)}
                </ul>
              </Card>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
