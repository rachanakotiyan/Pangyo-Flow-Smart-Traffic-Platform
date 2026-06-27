import Layout from "../components/Layout";
import { useState } from "react";

export default function Predictor() {
  const [segment, setSegment] = useState("Link 1");
  const [day, setDay] = useState("Monday");
  const [time, setTime] = useState(540);

  return (
    <Layout>
      <div className="grid grid-cols-[1.3fr_1fr] gap-6 min-h-[75vh]">

        {/* LEFT PANEL */}

        <div className="bg-white rounded-3xl p-8 shadow-sm">

          <h1 className="text-3xl font-bold mb-2">
            AI Prediction Center
          </h1>

          <p className="text-gray-500 mb-8">
            Run all 4 LightGBM models simultaneously.
          </p>

          {/* Segment */}

          <div className="mb-6">
           <label className="block text-xl font-bold mb-3 text-[#1b1b34]">
  Road Segment
</label>

            <select
             className="w-full border rounded-2xl p-4 text-lg font-medium"
              value={segment}
              onChange={(e) => setSegment(e.target.value)}
            >
              {Array.from({ length: 65 }, (_, i) => (
                <option key={i}>
                  Link {i + 1}
                </option>
              ))}
            </select>
          </div>

          {/* Day */}

          <div className="mb-6">
            <label className="block text-xl font-bold mb-3 text-[#1b1b34]">
  Day of Week
</label>

            <select
           className="w-full border rounded-2xl p-4 text-lg font-medium"
              value={day}
              onChange={(e) => setDay(e.target.value)}
            >
              <option>Monday</option>
              <option>Tuesday</option>
              <option>Wednesday</option>
              <option>Thursday</option>
              <option>Friday</option>
              <option>Saturday</option>
              <option>Sunday</option>
            </select>
          </div>

          {/* Time */}

          <div className="mb-8">
            <label className="block text-xl font-bold mb-3 text-[#1b1b34]">
  Time Interval
</label>

            <input
              type="range"
              min="0"
              max="1440"
              step="5"
              value={time}
              onChange={(e) => setTime(Number(e.target.value))}
              className="w-full"
            />

            <p className="mt-2 text-gray-500">
              Selected Minute: {time}
            </p>
          </div>

          <button className="w-full bg-[#5A5595] text-white py-4 rounded-2xl text-lg font-semibold">
            Run AI Prediction
          </button>

        </div>

        {/* RIGHT PANEL */}

      <div className="grid grid-cols-2 gap-5 auto-rows-fr">

          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <p className="text-gray-500">
              Predicted Speed
            </p>

            <h1 className="text-5xl font-bold mt-4">
              82
            </h1>

            <p className="text-xl text-gray-500">
              km/h
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <p className="text-gray-500">
              Queue Delay
            </p>

            <h1 className="text-5xl font-bold mt-4">
              14
            </h1>

            <p className="text-xl text-gray-500">
              minutes
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <p className="text-gray-500">
              Accident Risk
            </p>

            <h1 className="text-5xl font-bold text-red-500 mt-4">
              7.2
            </h1>

            <p className="text-xl text-gray-500">
              /10
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <p className="text-gray-500">
              Congestion Status
            </p>

            <h1 className="text-4xl font-bold text-red-500 mt-4">
              HIGH
            </h1>
          </div>

        <div className="col-span-2 bg-white rounded-3xl p-8 shadow-sm flex flex-col justify-center">

            <h2 className="text-2xl font-bold mb-5">
              AI Confidence Score
            </h2>

            <div className="w-full h-8 rounded-full bg-gray-200 overflow-hidden">

              <div
                className="h-full bg-[#5A5595]"
                style={{ width: "94%" }}
              />

            </div>

            <p className="mt-3 text-xl font-semibold">
              94%
            </p>

          </div>

        </div>

      </div>
    </Layout>
  );
}