import { useState } from "react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import Layout from "../components/Layout";
import Card, { btn, ErrorBox } from "../components/Card";
import ScenarioPicker from "../components/ScenarioPicker";
import { forecast, errorMessage, type Scenario, type ForecastResult } from "../api";

export default function Forecasts() {
  const [scenario, setScenario] = useState<Scenario>({ LINK_ID: 1, lane: 2, day: 3, minute: 480 });
  const [result, setResult] = useState<ForecastResult | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setLoading(true);
    setError("");
    try {
      setResult(await forecast(scenario));
    } catch (e) {
      setResult(null);
      setError(errorMessage(e));
    }
    setLoading(false);
  };

  const speedData = result && [
    { label: "Now", predicted: result.current.speed, actual: result.current.speed },
    ...result.forecast.map((h) => ({
      label: `+${h.minutes} min`, predicted: h.speed, actual: h.actual_speed,
    })),
  ];
  const delayData = result && [
    { label: "Now", predicted: result.current.queue_delay, actual: result.current.queue_delay },
    ...result.forecast.map((h) => ({
      label: `+${h.minutes} min`, predicted: h.queue_delay, actual: h.actual_queue_delay,
    })),
  ];

  return (
    <Layout>
      <div className="grid grid-cols-[1fr_2fr] gap-6">
        <Card title="Scenario">
          <ScenarioPicker value={scenario} onChange={setScenario} />
          <button className={`${btn} w-full mt-8`} onClick={run} disabled={loading}>
            {loading ? "Forecasting..." : "Generate Forecast"}
          </button>
        </Card>

        <div className="space-y-6">
          {error && <ErrorBox message={error} />}
          {!result && !error && (
            <Card>
              <p className="text-gray-500">
                Generate a 5, 15, 30 and 60 minute forecast and compare it with
                what the dataset actually recorded.
              </p>
            </Card>
          )}
          {speedData && <Chart title="Speed (km/h)" data={speedData} />}
          {delayData && <Chart title="Queue delay (seconds)" data={delayData} />}
          {result && (
            <p className="text-gray-500 text-sm">
              The queue delay forecast is the weakest model: on the test days it
              is no better than the typical delay for that time of day.
            </p>
          )}
        </div>
      </div>
    </Layout>
  );
}

function Chart({ title, data }: { title: string; data: { label: string; predicted: number; actual: number | null }[] }) {
  return (
    <Card title={title}>
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="label" />
          <YAxis domain={["auto", "auto"]} />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="predicted" name="Predicted" stroke="#5A5595" strokeWidth={3} />
          <Line type="monotone" dataKey="actual" name="Actual" stroke="#9ca3af" strokeDasharray="6 4" strokeWidth={2} />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}
