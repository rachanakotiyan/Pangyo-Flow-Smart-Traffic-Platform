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

  const [summary, setSummary] = useState("");

  const [importance, setImportance] =
    useState<any[]>([]);

  const [drivers, setDrivers] =
    useState<string[]>([]);

  const [confidence, setConfidence] =
    useState(0);

  const handleExplain = async () => {

    try {

      const payload = {

        vehicles: vehicles,
        speed_arith: speed,
        queue_delay: delay,
        lane: lanes

      };

      const result =
        await runExplanation(payload);

      setImportance(result.importance);
      setSummary(result.summary);
      setDrivers(result.drivers);
      setConfidence(result.confidence);

    } catch (error) {

      console.log(error);
      alert("Explanation failed");

    }
  };

  return (

    <Layout>

      <div className="grid grid-cols-[1.2fr_1.3fr_0.9fr] gap-6 h-[82vh]">

        {/* LEFT PANEL */}

        <div className="bg-white rounded-3xl p-6 shadow-sm h-full">

          <h1 className="text-3xl font-bold mb-8">
            Explainable AI Dashboard
          </h1>

          <div className="space-y-10">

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
                Lanes: {lanes}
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
            Feature Importance
          </h2>

          <ResponsiveContainer
            width="100%"
            height="90%"
          >

            <BarChart data={importance}>

              <CartesianGrid strokeDasharray="3 3" />

              <XAxis dataKey="feature" />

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

          {/* Confidence */}

          <div className="bg-white rounded-3xl p-6 shadow-sm">

            <h2 className="text-2xl font-bold mb-5">
              Model Confidence
            </h2>

            <div className="w-full h-5 bg-gray-200 rounded-full overflow-hidden">

              <div
                className="h-full bg-[#625ca8] rounded-full"
                style={{
                  width: `${confidence}%`
                }}
              />

            </div>

            <p className="mt-5 text-5xl font-bold">
              {confidence}%
            </p>

          </div>

        </div>

      </div>

    </Layout>

  );
}