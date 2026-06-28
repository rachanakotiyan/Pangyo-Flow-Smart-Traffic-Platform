import Layout from "../components/Layout";
import { useState } from "react";
import { runPrediction } from "../services/predictionService";

export default function Predictor() {
  const [segment, setSegment] = useState("Link 1");
  const [day, setDay] = useState("Monday");
  const [time, setTime] = useState(540);
  const [vehicles, setVehicles] = useState(150);
  const [lane, setLane] = useState(3);
  const [avgSpeed, setAvgSpeed] = useState(80);
  const [queueDelay, setQueueDelay] = useState(10);

  const [speed, setSpeed] = useState(0);
  const [delay, setDelay] = useState(0);
  const [risk, setRisk] = useState(0);
  const [congestion, setCongestion] = useState("UNKNOWN");

  const handlePrediction = async () => {
    try {
      const linkId = Number(segment.split(" ")[1]);

      const payload = {
        LINK_ID: linkId,
        day_of_week: day,
        minute: time,
        vehicles: vehicles,
        lane: lane,
        speed_arith: avgSpeed,
        speed_harm: avgSpeed - 2,
        speed_delta: 2,
        queue_delay: queueDelay,
      };

      const result = await runPrediction(payload);

      setSpeed(result.predicted_speed);
      setDelay(result.queue_delay);
      setRisk(result.accident_risk);
      setCongestion(result.congestion_status);
    } catch (error) {
      console.error(error);
      alert("Prediction failed");
    }
  };

  return (
    <Layout>
      <div className="grid grid-cols-[1.45fr_1fr] gap-6 min-h-[82vh]">

        {/* LEFT PANEL */}

        <div className="bg-white rounded-3xl p-8 shadow-sm">

          <h1 className="text-4xl font-bold mb-3">
            AI Prediction Center
          </h1>

          <p className="text-gray-500 text-lg mb-8">
            Run all 4 LightGBM models simultaneously.
          </p>

          <div className="grid grid-cols-2 gap-6">

            <div>
              <label className="block font-semibold text-lg mb-3">
                Road Segment
              </label>

              <select
                className="w-full border rounded-2xl p-4 text-lg"
                value={segment}
                onChange={(e) => setSegment(e.target.value)}
              >
                {Array.from({ length: 65 }, (_, i) => (
                  <option key={i}>Link {i + 1}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-lg mb-3">
                Day of Week
              </label>

              <select
                className="w-full border rounded-2xl p-4 text-lg"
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

            <div>
              <label className="block font-semibold text-lg mb-3">
                Vehicle Count
              </label>

              <input
                type="number"
                value={vehicles}
                onChange={(e) => setVehicles(Number(e.target.value))}
                className="w-full border rounded-2xl p-4 text-lg"
              />
            </div>

            <div>
              <label className="block font-semibold text-lg mb-3">
                Lane Number
              </label>

              <select
                value={lane}
                onChange={(e) => setLane(Number(e.target.value))}
                className="w-full border rounded-2xl p-4 text-lg"
              >
                <option value={1}>Lane 1</option>
                <option value={2}>Lane 2</option>
                <option value={3}>Lane 3</option>
                <option value={4}>Lane 4</option>
                <option value={5}>Lane 5</option>
                <option value={6}>Shoulder Lane</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-lg mb-3">
                Average Speed (km/h)
              </label>

              <input
                type="number"
                value={avgSpeed}
                onChange={(e) => setAvgSpeed(Number(e.target.value))}
                className="w-full border rounded-2xl p-4 text-lg"
              />
            </div>

            <div>
              <label className="block font-semibold text-lg mb-3">
                Queue Delay (minutes)
              </label>

              <input
                type="number"
                value={queueDelay}
                onChange={(e) => setQueueDelay(Number(e.target.value))}
                className="w-full border rounded-2xl p-4 text-lg"
              />
            </div>
          </div>

          {/* TIME */}

          <div className="mt-8">
            <label className="block font-semibold text-lg mb-3">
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

            <p className="mt-3 text-gray-500 text-lg">
              Selected Minute: {time}
            </p>
          </div>

          <button
            onClick={handlePrediction}
            className="w-full bg-[#5A5595] text-white py-4 rounded-2xl text-xl font-semibold mt-8 hover:bg-[#4d4885]"
          >
            Run AI Prediction
          </button>
        </div>

        {/* RIGHT PANEL */}

        <div className="grid grid-cols-2 gap-5 auto-rows-fr">

          <div className="bg-white rounded-3xl p-6 shadow-sm h-56">
            <p className="text-gray-500 text-lg">
              Predicted Speed
            </p>

            <h1 className="text-5xl font-bold mt-8">
              {speed.toFixed(2)}
            </h1>

            <p className="text-xl text-gray-500 mt-2">
              km/h
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm h-56">
            <p className="text-gray-500 text-lg">
              Queue Delay
            </p>

            <h1 className="text-5xl font-bold mt-8">
              {delay.toFixed(2)}
            </h1>

            <p className="text-xl text-gray-500 mt-2">
              minutes
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm h-56">
            <p className="text-gray-500 text-lg">
              Accident Risk
            </p>

            <h1 className="text-5xl font-bold text-red-500 mt-8">
              {risk.toFixed(2)}
            </h1>

            <p className="text-xl text-gray-500 mt-2">
              /10
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm h-56">
            <p className="text-gray-500 text-lg">
              Congestion Status
            </p>

            <h1 className="text-4xl font-bold text-red-500 mt-12">
              {congestion}
            </h1>
          </div>

          <div className="col-span-2 bg-white rounded-3xl p-8 shadow-sm h-48 flex flex-col justify-center">

            <h2 className="text-2xl font-bold mb-5">
              AI Confidence Score
            </h2>

            <div className="w-full h-7 rounded-full bg-gray-200 overflow-hidden">
              <div
                className="h-full bg-[#5A5595]"
                style={{ width: "94%" }}
              />
            </div>

            <p className="mt-4 text-xl font-semibold">
              94%
            </p>

          </div>

        </div>

      </div>
    </Layout>
  );
}