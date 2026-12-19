import { useEffect, useState } from "react";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import Card, { ErrorBox } from "../components/Card";
import { getStats, getMeta, errorMessage, type StatsResult, type MetaResult } from "../api";

export default function Dashboard() {
  const [stats, setStats] = useState<StatsResult | null>(null);
  const [meta, setMeta] = useState<MetaResult | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getStats(), getMeta()])
      .then(([s, m]) => { setStats(s); setMeta(m); })
      .catch((e) => setError(errorMessage(e)));
  }, []);

  if (error) return <Layout><ErrorBox message={error} /></Layout>;
  if (!stats || !meta) return <Layout><p className="text-gray-500">Loading...</p></Layout>;

  const n = stats.network;
  const m = meta.metrics;
  const hourly = stats.hourly.map((h) => ({ ...h, label: `${h.hour}:00` }));

  return (
    <Layout>
      <p className="text-gray-500 mb-5">
        Simulated Pangyo Techno Valley traffic: {n.links} road segments, 6 lanes,
        14 days, one reading every 5 minutes.
      </p>

      <div className="grid grid-cols-4 gap-5 mb-5">
        <StatCard title="Average speed" value={`${n.avg_speed.toFixed(0)} km/h`} />
        <StatCard title="Average queue delay" value={`${n.avg_queue_delay.toFixed(0)} s`} />
        <StatCard title="Time spent congested" value={`${(n.congestion_rate * 100).toFixed(1)}%`} />
        <StatCard title="Road segments" value={`${n.links}`} />
      </div>

      <div className="grid grid-cols-2 gap-5 mb-5">
        <Card title="Vehicles per link by hour">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={hourly}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" interval={2} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="avg_vehicles" name="Vehicles / 5 min" fill="#5A5595" />
            </BarChart>
          </ResponsiveContainer>
          <p className="text-gray-500 text-sm mt-2">
            Two peaks: 08:00 to 09:59 and 18:00 to 19:59.
          </p>
        </Card>

        <Card title="Average speed by hour (km/h)">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={hourly}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" interval={2} />
              <YAxis domain={[0, 220]} />
              <Tooltip />
              <Line type="monotone" dataKey="avg_speed" name="Speed" stroke="#5A5595" strokeWidth={3} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
          <p className="text-gray-500 text-sm mt-2">
            Speed stays flat even at the peaks: the simulation adds vehicles
            without slowing traffic on average.
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-5">
        <Card title="Most congested links">
          <table className="w-full text-left">
            <thead className="text-gray-500 text-sm">
              <tr><th className="pb-2">Link</th><th>Congested</th><th>Avg speed</th></tr>
            </thead>
            <tbody>
              {stats.top_congested_links.map((l) => (
                <tr key={l.LINK_ID} className="border-t border-gray-100">
                  <td className="py-2 font-semibold">Link {l.LINK_ID}</td>
                  <td>{(l.congestion_rate * 100).toFixed(1)}% of the time</td>
                  <td>{l.avg_speed.toFixed(0)} km/h</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>

        <Card title="How good are the models? (held-out days)">
          <table className="w-full text-left">
            <thead className="text-gray-500 text-sm">
              <tr><th className="pb-2">15 min ahead</th><th>Model</th><th>Last value</th><th>Typical for time</th></tr>
            </thead>
            <tbody>
              <tr className="border-t border-gray-100">
                <td className="py-2">Speed error (km/h)</td>
                <td className="font-bold">{m.speed_15min.model_mae}</td>
                <td>{m.speed_15min.baseline_mae}</td>
                <td>{m.speed_15min.seasonal_mae}</td>
              </tr>
              <tr className="border-t border-gray-100">
                <td className="py-2">Delay error (s)</td>
                <td className="font-bold">{m.delay_15min.model_mae}</td>
                <td>{m.delay_15min.baseline_mae}</td>
                <td>{m.delay_15min.seasonal_mae}</td>
              </tr>
              <tr className="border-t border-gray-100">
                <td className="py-2">Congestion F1</td>
                <td className="font-bold">{m.congestion_15min.model_f1}</td>
                <td>{m.congestion_15min.baseline_f1}</td>
                <td>-</td>
              </tr>
            </tbody>
          </table>
          <p className="text-gray-500 text-sm mt-3">
            Lower is better for errors, higher for F1. The delay model does not
            yet beat the typical value for the time of day.
          </p>
        </Card>
      </div>
    </Layout>
  );
}
