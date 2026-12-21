import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Card, { ErrorBox, LoadingState } from "../components/Card";
import Layout from "../components/Layout";
import StatCard from "../components/StatCard";
import {
  errorMessage,
  getMeta,
  getStats,
  type MetaResult,
  type StatsResult,
} from "../api";

type HourlyMetric = "avg_vehicles" | "avg_speed" | "congestion_rate";

const HOURLY_LABELS: Record<HourlyMetric, { label: string; unit: string }> = {
  avg_vehicles: { label: "Vehicles per link / 5 min", unit: "vehicles" },
  avg_speed: { label: "Average speed", unit: "km/h" },
  congestion_rate: { label: "Congestion share", unit: "%" },
};

export default function Dashboard() {
  const [stats, setStats] = useState<StatsResult | null>(null);
  const [meta, setMeta] = useState<MetaResult | null>(null);
  const [metric, setMetric] = useState<HourlyMetric>("avg_vehicles");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getStats(), getMeta()])
      .then(([nextStats, nextMeta]) => {
        setStats(nextStats);
        setMeta(nextMeta);
      })
      .catch((cause: unknown) => setError(errorMessage(cause)));
  }, []);

  const hourly = stats?.hourly.map((row) => ({
    ...row,
    hourLabel: `${String(row.hour).padStart(2, "0")}:00`,
    congestion_percent: row.congestion_rate * 100,
  }));
  const metricKey = metric === "congestion_rate" ? "congestion_percent" : metric;
  const metricInfo = HOURLY_LABELS[metric];

  return (
    <Layout>
      <div className="page-stack">
        <div className="notice">
          Historical Pangyo Techno Valley sample · 66 road segments · 6 lanes ·
          14 days · readings every 5 minutes. This is not a live traffic feed.
        </div>
        {error && <ErrorBox message={error} />}
        {!stats || !meta ? (
          error ? null : <Card><LoadingState label="Loading network summaries…" /></Card>
        ) : (
          <>
            <section className="section-grid" aria-label="Network summary metrics">
              <div className="span-3">
                <StatCard title="Average speed" value={`${stats.network.avg_speed.toFixed(1)} km/h`} />
              </div>
              <div className="span-3">
                <StatCard title="Average queue delay" value={`${stats.network.avg_queue_delay.toFixed(1)} s`} />
              </div>
              <div className="span-3">
                <StatCard
                  title="Congestion share"
                  value={`${(stats.network.congestion_rate * 100).toFixed(1)}%`}
                  note="Share of observed network readings classified congested"
                />
              </div>
              <div className="span-3">
                <StatCard
                  title="Road segments"
                  value={String(stats.network.links)}
                  note="Across six lanes in the historical sample"
                />
              </div>
            </section>

            <section className="section-grid">
              <Card
                title="Road-segment overview"
                subtitle="Highest observed congestion share among the segments returned by the network summary."
                className="span-7"
              >
                <div className="chart-frame">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={stats.top_congested_links}
                      layout="vertical"
                      margin={{ top: 4, right: 20, bottom: 4, left: 2 }}
                    >
                      <CartesianGrid horizontal={false} stroke="#e8e5dc" />
                      <XAxis
                        type="number"
                        domain={[0, 100]}
                        tickFormatter={(value: number) => `${value}%`}
                        tick={{ fill: "#77776c", fontSize: 10 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        type="category"
                        dataKey="LINK_ID"
                        tickFormatter={(value: number) => `Link ${value}`}
                        tick={{ fill: "#555b52", fontSize: 11 }}
                        axisLine={false}
                        tickLine={false}
                        width={65}
                      />
                      <Tooltip
                        formatter={(value) => [`${Number(value).toFixed(1)}%`, "Congestion share"]}
                        contentStyle={{ borderColor: "#dddad0", borderRadius: 6, fontSize: 11 }}
                        cursor={{ fill: "#f6f5f0" }}
                      />
                      <Bar
                        dataKey={(row) => row.congestion_rate * 100}
                        name="Congestion share"
                        fill="#77836a"
                        radius={[0, 3, 3, 0]}
                        barSize={18}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              <Card
                title="Hourly traffic profile"
                subtitle={metricInfo.label}
                className="span-5"
                action={
                  <select
                    className="field-control"
                    aria-label="Hourly profile metric"
                    value={metric}
                    onChange={(event) => setMetric(event.target.value as HourlyMetric)}
                  >
                    <option value="avg_vehicles">Vehicles / link</option>
                    <option value="avg_speed">Average speed</option>
                    <option value="congestion_rate">Congestion share</option>
                  </select>
                }
              >
                <div className="chart-frame">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={hourly} margin={{ top: 8, right: 8, bottom: 0, left: -18 }}>
                      <CartesianGrid vertical={false} stroke="#e8e5dc" />
                      <XAxis
                        dataKey="hourLabel"
                        interval={3}
                        tick={{ fill: "#77776c", fontSize: 9 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tickFormatter={(value: number) => metric === "congestion_rate" ? `${value}%` : String(Math.round(value))}
                        tick={{ fill: "#77776c", fontSize: 9 }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        formatter={(value) => [
                          `${Number(value).toFixed(1)} ${metricInfo.unit}`,
                          metricInfo.label,
                        ]}
                        contentStyle={{ borderColor: "#dddad0", borderRadius: 6, fontSize: 11 }}
                      />
                      <Bar dataKey={metricKey} fill="#53624b" radius={[2, 2, 0, 0]} barSize={12} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </section>

            <section className="section-grid">
              <Card
                title="Most-congested links"
                subtitle="Historical averages for the five links with the highest congestion share."
                className="span-7"
              >
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Segment</th>
                        <th>Congestion share</th>
                        <th>Avg speed</th>
                        <th>Avg queue delay</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.top_congested_links.map((link) => (
                        <tr key={link.LINK_ID}>
                          <td className="numeric">Link {link.LINK_ID}</td>
                          <td className="numeric">{(link.congestion_rate * 100).toFixed(1)}%</td>
                          <td className="numeric">{link.avg_speed.toFixed(1)} km/h</td>
                          <td className="numeric">{link.avg_queue_delay.toFixed(1)} s</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>

              <Card
                title="Model performance"
                subtitle="Held-out test days · lower error is better; higher F1 is better."
                className="span-5"
              >
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr><th>15 min ahead</th><th>Model</th><th>Last value</th><th>Typical</th></tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>Speed MAE</td>
                        <td className="numeric">{meta.metrics.speed_15min.model_mae}</td>
                        <td className="numeric">{meta.metrics.speed_15min.baseline_mae}</td>
                        <td className="numeric">{meta.metrics.speed_15min.seasonal_mae}</td>
                      </tr>
                      <tr>
                        <td>Delay MAE</td>
                        <td className="numeric">{meta.metrics.delay_15min.model_mae}</td>
                        <td className="numeric">{meta.metrics.delay_15min.baseline_mae}</td>
                        <td className="numeric">{meta.metrics.delay_15min.seasonal_mae}</td>
                      </tr>
                      <tr>
                        <td>Congestion F1</td>
                        <td className="numeric">{meta.metrics.congestion_15min.model_f1}</td>
                        <td className="numeric">{meta.metrics.congestion_15min.baseline_f1}</td>
                        <td>—</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="panel-subtitle mt-3">
                  Demonstration results on this dataset, not verified real-world performance.
                </p>
              </Card>
            </section>
          </>
        )}
      </div>
    </Layout>
  );
}
