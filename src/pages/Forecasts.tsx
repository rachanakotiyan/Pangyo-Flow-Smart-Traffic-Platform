import Layout from "../components/Layout";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

const forecastData = [
  { time: "Now", speed: 83, delay: 10 },
  { time: "+5m", speed: 81, delay: 12 },
  { time: "+15m", speed: 77, delay: 16 },
  { time: "+30m", speed: 72, delay: 22 },
  { time: "+60m", speed: 68, delay: 31 }
];

export default function Forecasts() {
  return (
    <Layout>
      <div className="grid grid-cols-3 gap-6">

        {/* Left Section */}

        <div className="col-span-2 space-y-6">

          {/* Speed Forecast */}

          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <h2 className="text-3xl font-bold mb-2">
              Speed Forecast
            </h2>

            <p className="text-gray-500 mb-6">
              Multi-horizon traffic speed predictions.
            </p>

            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={forecastData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="speed"
                  stroke="#625ca8"
                  strokeWidth={4}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Delay Forecast */}

          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <h2 className="text-3xl font-bold mb-2">
              Queue Delay Forecast
            </h2>

            <p className="text-gray-500 mb-6">
              Predicted delay growth over time.
            </p>

            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={forecastData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="delay"
                  stroke="#ff5b5b"
                  strokeWidth={4}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Section */}

        <div className="space-y-6">

          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <h2 className="text-2xl font-bold mb-4">
              Forecast Summary
            </h2>

            <div className="space-y-4">

              {forecastData.map((item) => (
                <div
                  key={item.time}
                  className="flex justify-between border-b pb-2"
                >
                  <span className="font-semibold">
                    {item.time}
                  </span>

                  <span>
                    {item.speed} km/h
                  </span>

                  <span>
                    {item.delay} min
                  </span>
                </div>
              ))}

            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <h2 className="text-2xl font-bold mb-4">
              AI Forecast Insights
            </h2>

            <ul className="space-y-4 text-lg">
              <li>
                🚦 Evening congestion expected.
              </li>

              <li>
                ⏳ Delay likely to increase by 38%.
              </li>

              <li>
                🟡 Activate adaptive traffic signals.
              </li>

              <li>
                🛣 Consider opening shoulder lane.
              </li>
            </ul>
          </div>

        </div>

      </div>
    </Layout>
  );
}