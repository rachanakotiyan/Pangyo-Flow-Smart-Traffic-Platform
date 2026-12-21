import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Card from "./Card";

export type ForecastPoint = {
  horizon: string;
  predicted: number;
  actual: number | null;
};

export default function ForecastChart({
  title,
  unit,
  data,
  subtitle,
}: {
  title: string;
  unit: string;
  data: ForecastPoint[];
  subtitle?: string;
}) {
  return (
    <Card title={title} subtitle={subtitle}>
      <div className="chart-legend mb-2">
        <span className="legend-item"><span className="legend-swatch" />Predicted</span>
        <span className="legend-item"><span className="legend-swatch actual" />Actual reading</span>
      </div>
      <div className="chart-frame chart-frame-short">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 10, right: 12, bottom: 0, left: -15 }}>
            <CartesianGrid vertical={false} stroke="#e8e5dc" />
            <XAxis
              dataKey="horizon"
              tick={{ fill: "#77776c", fontSize: 10 }}
              axisLine={{ stroke: "#dddad0" }}
              tickLine={false}
            />
            <YAxis
              domain={["auto", "auto"]}
              tick={{ fill: "#77776c", fontSize: 9 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              formatter={(value, name) => [`${Number(value).toFixed(2)} ${unit}`, name === "predicted" ? "Predicted" : "Actual"]}
              contentStyle={{ borderColor: "#dddad0", borderRadius: 6, fontSize: 11 }}
              labelStyle={{ color: "#77776c", marginBottom: 4 }}
            />
            <Line
              type="monotone"
              dataKey="predicted"
              name="Predicted"
              stroke="#53624b"
              strokeWidth={2}
              dot={{ r: 3, fill: "#53624b" }}
              activeDot={{ r: 4 }}
              isAnimationActive={false}
            />
            <Line
              type="monotone"
              dataKey="actual"
              name="Actual reading"
              stroke="#c77b55"
              strokeWidth={1.6}
              strokeDasharray="5 4"
              dot={{ r: 3, fill: "#c77b55" }}
              connectNulls={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}
