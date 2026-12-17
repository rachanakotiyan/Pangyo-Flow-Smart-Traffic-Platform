import Layout from "../components/Layout";
import { useState } from "react";
import { runExplanation }
from "../services/explainService";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

export default function Explainability() {

  const [vehicles, setVehicles] = useState(300);
  const [speed, setSpeed] = useState(60);
  const [delay, setDelay] = useState(10);
  const [lanes, setLanes] = useState(3);

  const [link, setLink] = useState(1);

  const [summary, setSummary] = useState("");

  const [importance, setImportance] =
    useState<{ feature: string; importance: number }[]>([]);

  const [drivers, setDrivers] =
    useState<string[]>([]);

  const handleExplain = async () => {

    try {

      const payload = {

        LINK_ID: link,
        vehicles: vehicles,
        speed_arith: speed,
        speed_harm: Math.max(0, speed - 2),
        speed_delta: 2,
        queue_delay: delay,
        lane: lanes

      };

      const result =
        await runExplanation(payload);

      setImportance(result.importance);
      setSummary(result.summary);
      setDrivers(result.drivers);

    } catch (error) {

      console.log(error);
      alert("Explanation failed");

    }
  };

  return (

    <Layout>

      <div className="grid grid-cols-[1.2fr_1.3fr_0.9fr] gap-6 min-h-[82vh]">

        {/* LEFT PANEL */}

        <div className="bg-white rounded-3xl p-6 shadow-sm h-full">

          <h1 className="text-3xl font-bold mb-8">
            Explainable AI Dashboard
          </h1>

          <div className="space-y-10">

            <div>
              <label className="font-semibold text-lg block">
                Road Segment
              </label>
              <select
                value={link}
                onChange={(e) => setLink(Number(e.target.value))}
                className="w-full mt-3 border p-3 rounded-2xl"
              >
                {Array.from({ length: 65 }, (_, i) => (
                  <option key={i} value={i + 1}>Link {i + 1}</option>
                ))}
              </select>
            </div>

            <div>

              <label className="font-semibold text-lg">
                Vehicles: {vehicles}
              </label>

              <input
                type="range"
                min="50"
                max="1000"
                value={vehicles}
                onChange={(e) =>
                  setVehicles(Number(e.target.value))
                }
                className="w-full mt-3"
              />

            </div>

            <div>

              <label className="font-semibold text-lg">
                Average Speed: {speed} km/h
              </label>

              <input
                type="range"
                min="5"
                max="120"
                value={speed}
                onChange={(e) =>
                  setSpeed(Number(e.target.value))
                }
                className="w-full mt-3"
              />

            </div>

            <div>

              <label className="font-semibold text-lg">
                Queue Delay: {delay} min
              </label>

              <input
                type="range"
                min="0"
                max="60"
                value={delay}
                onChange={(e) =>
                  setDelay(Number(e.target.value))
                }
                className="w-full mt-3"
              />

            </div>

            <div>

              <label className="font-semibold text-lg">
                Lane Number: {lanes}
              </label>

              <input
                type="range"
                min="1"
                max="6"
                value={lanes}
                onChange={(e) =>
                  setLanes(Number(e.target.value))
                }
                className="w-full mt-3"
              />

            </div>

          </div>

          <button
            onClick={handleExplain}
            className="mt-10 w-full bg-[#625ca8] text-white py-4 rounded-2xl font-semibold hover:bg-[#4f498e]"
          >
            Generate Explanation
          </button>

        </div>

        {/* CENTER PANEL */}

        <div className="bg-white rounded-3xl p-6 shadow-sm h-full">

          <h2 className="text-3xl font-bold mb-6">
            Contribution to Accident Risk
          </h2>

          <ResponsiveContainer
            width="100%"
            height={450}
          >

            <BarChart data={importance}>

              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="feature" interval={0} angle={-30} textAnchor="end" height={90} />

              <YAxis />

              <Tooltip />

              <Bar
                dataKey="importance"
                fill="#625ca8"
                radius={[8, 8, 0, 0]}
              />

            </BarChart>

          </ResponsiveContainer>

        </div>

        {/* RIGHT PANEL */}

        <div className="space-y-6">

          {/* AI Explanation */}

          <div className="bg-white rounded-3xl p-6 shadow-sm">

            <h2 className="text-2xl font-bold mb-4">
              AI Explanation
            </h2>

            <p className="text-gray-700 leading-relaxed">
              {summary}
            </p>

          </div>

          {/* Key Drivers */}

          <div className="bg-white rounded-3xl p-6 shadow-sm">

            <h2 className="text-2xl font-bold mb-4">
              Key Drivers
            </h2>

            <ul className="space-y-3">

              {drivers.map((driver, index) => (

                <li
                  key={index}
                  className="text-lg"
                >
                  • {driver}
                </li>

              ))}

            </ul>

          </div>

        </div>

      </div>

    </Layout>

  );
}