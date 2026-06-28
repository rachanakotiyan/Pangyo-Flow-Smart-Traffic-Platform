import Layout from "../components/Layout";
import { useState } from "react";
import { runPrediction } from "../services/predictionService";

export default function Simulation() {

  const [vehicles, setVehicles] = useState(300);
  const [speed, setSpeed] = useState(60);
  const [delay, setDelay] = useState(10);
  const [lanes, setLanes] = useState(3);

  const [predictedSpeed, setPredictedSpeed] = useState(0);
  const [risk, setRisk] = useState(0);
  const [congestion, setCongestion] = useState("UNKNOWN");
  const [queueForecast, setQueueForecast] = useState(0);
  const [insight, setInsight] = useState("");

  const handleSimulation = async () => {

    try {

      const payload = {
        LINK_ID: 42,
        day_of_week: "Monday",
        minute: 540,

        vehicles: vehicles,
        lane: lanes,

        speed_arith: speed,
        speed_harm: speed - 2,
        speed_delta: 2,

        queue_delay: delay
      };

      const result = await runPrediction(payload);

      setPredictedSpeed(result.predicted_speed);
      setRisk(result.accident_risk);
      setQueueForecast(result.queue_delay);

      setCongestion(
        result.congestion_status === "1"
          ? "HIGH"
          : "LOW"
      );

      let aiInsight = "";

      if (vehicles > 500)
        aiInsight +=
          "Heavy traffic volume detected. ";

      if (speed < 40)
        aiInsight +=
          "Low speeds indicate congestion buildup. ";

      if (delay > 20)
        aiInsight +=
          "Queue delays are increasing network stress. ";

      if (lanes <= 2)
        aiInsight +=
          "Limited lane capacity may worsen congestion. ";

      if (result.accident_risk > 6)
        aiInsight +=
          "Elevated accident risk detected. ";

      if (aiInsight === "")
        aiInsight =
          "Traffic conditions are stable.";

      setInsight(aiInsight);

    } catch (error) {

      console.log(error);
      alert("Simulation failed");

    }
  };

  return (

    <Layout>

      <div className="grid grid-cols-[1.8fr_1fr] gap-6 min-h-[70vh]">

        {/* LEFT PANEL */}

        <div className="bg-white rounded-3xl p-6 shadow-sm">

          <h1 className="text-4xl font-bold mb-2">
            Traffic Simulation Console
          </h1>

          <p className="text-gray-500 mb-6">
            Perform what-if traffic analysis.
          </p>

          {/* Vehicles */}

          <div className="mb-8">

            <label className="font-bold">
              Vehicle Count: {vehicles}
            </label>

            <input
              type="range"
              min="50"
              max="1000"
              value={vehicles}
              onChange={(e) =>
                setVehicles(Number(e.target.value))
              }
              className="w-full"
            />

          </div>

          {/* Speed */}

          <div className="mb-8">

            <label className="font-bold">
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
              className="w-full"
            />

          </div>

          {/* Delay */}

          <div className="mb-8">

            <label className="font-bold">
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
              className="w-full"
            />

          </div>

          {/* Lanes */}

          <div className="mb-8">

            <label className="font-bold">
              Number of Lanes: {lanes}
            </label>

            <input
              type="range"
              min="1"
              max="6"
              value={lanes}
              onChange={(e) =>
                setLanes(Number(e.target.value))
              }
              className="w-full"
            />

          </div>

          <button
            onClick={handleSimulation}
            className="w-full bg-[#625ca8] text-white py-4 rounded-2xl font-semibold hover:bg-[#4f498e]"
          >
            Run Simulation
          </button>

        </div>

        {/* RIGHT PANEL */}

        <div className="space-y-4">

          <div className="bg-white rounded-3xl p-4 shadow-sm min-h-[110px]">

            <h2 className="text-xl font-bold mb-2">
              Predicted Speed
            </h2>

            <h1 className="text-4xl font-bold">
              {predictedSpeed.toFixed(2)}
            </h1>

            <p className="text-gray-500">
              km/h
            </p>

          </div>

          <div className="bg-white rounded-3xl p-4 shadow-sm min-h-[110px]">

            <h2 className="text-xl font-bold mb-2">
              Queue Delay
            </h2>

            <h1 className="text-4xl font-bold">
              {queueForecast.toFixed(2)}
            </h1>

            <p className="text-gray-500">
              minutes
            </p>

          </div>

          <div className="bg-white rounded-3xl p-4 shadow-sm min-h-[110px]">

            <h2 className="text-xl font-bold mb-2">
              Accident Risk
            </h2>

            <h1 className="text-4xl text-red-500 font-bold">
              {risk.toFixed(2)}
            </h1>

          </div>

          <div className="bg-white rounded-3xl p-4 shadow-sm min-h-[110px]">

            <h2 className="text-xl font-bold mb-2">
              Congestion
            </h2>

            <h1 className="text-3xl font-bold">
              {congestion}
            </h1>

          </div>

          <div className="bg-white rounded-3xl p-4 shadow-sm min-h-[120px]">

            <h2 className="text-xl font-bold mb-2">
              AI Insight
            </h2>

            <p className="text-gray-700 leading-relaxed">
              {insight}
            </p>

          </div>

        </div>

      </div>

    </Layout>
  );
}