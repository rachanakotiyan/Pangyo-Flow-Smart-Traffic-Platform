import Layout from "../components/Layout";
import { useState } from "react";
import { runForecast } from "../services/forecastService";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

export default function Forecasts() {
  const [segment, setSegment] = useState("Link 1");
  const [hours, setHours] = useState(3);
  const [forecastData, setForecastData] = useState<{ hour: string; speed: number }[]>([]);

  const handleForecast = async () => {
    try {
      const linkId = Number(segment.split(" ")[1]);

      const result = await runForecast(
        linkId,
        hours
      );

      setForecastData(result);

    } catch (error) {
      console.error(error);
      alert("Forecast generation failed");
    }
  };

  return (
    <Layout>

      <div className="grid grid-cols-[2fr_1fr] gap-6 min-h-[82vh]">

        {/* LEFT SIDE */}

        <div className="space-y-6">

          {/* CONTROLS */}

          <div className="bg-white rounded-3xl p-6 shadow-sm">

            <h2 className="text-3xl font-bold mb-6">
              AI Traffic Forecasting
            </h2>

            <div className="grid grid-cols-2 gap-5">

              <div>
                <label className="font-semibold block mb-2">
                  Road Segment
                </label>

                <select
                  className="w-full border p-3 rounded-2xl"
                  value={segment}
                  onChange={(e) =>
                    setSegment(e.target.value)
                  }
                >
                  {Array.from({ length: 65 }, (_, i) => (
                    <option key={i}>
                      Link {i + 1}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold block mb-2">
                  Forecast Horizon
                </label>

                <select
                  className="w-full border p-3 rounded-2xl"
                  value={hours}
                  onChange={(e) =>
                    setHours(Number(e.target.value))
                  }
                >
                  <option value={1}>1 Hour</option>
                  <option value={2}>2 Hours</option>
                  <option value={3}>3 Hours</option>
                </select>
              </div>

            </div>

            <button
              onClick={handleForecast}
              className="mt-6 w-full bg-[#625ca8] text-white py-4 rounded-2xl font-semibold"
            >
              Generate Forecast
            </button>

          </div>

          {/* CHARTS */}

          <div>

            {/* SPEED */}

            <div className="bg-white rounded-3xl p-6 shadow-sm">

              <h2 className="text-2xl font-bold mb-2">
                Speed Forecast
              </h2>

              <p className="text-gray-500 mb-4">
                Multi-horizon traffic speed predictions.
              </p>

              <ResponsiveContainer
                width="100%"
                height={260}
              >
                <LineChart data={forecastData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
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

          </div>

        </div>

        {/* RIGHT SIDE */}

        <div className="space-y-6">

          {/* SUMMARY */}

          <div className="bg-white rounded-3xl p-6 shadow-sm">

            <h2 className="text-2xl font-bold mb-5">
              Forecast Summary
            </h2>

          <div className="space-y-5 overflow-y-auto h-[200px] pr-2">

              {forecastData.map((item, index) => (

                <div
  key={index}
  className="flex justify-between items-center py-6"
>
  <span className="font-bold text-xl text-[#1b1b34]">
    {item.hour}
  </span>

  <span className="text-2xl font-bold text-[#625ca8]">
    {item.speed} km/h
  </span>

</div>

              ))}

            </div>

          </div>

        </div>

      </div>

    </Layout>
  );
}