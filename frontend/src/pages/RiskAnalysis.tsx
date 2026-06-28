import Layout from "../components/Layout";
import { useState } from "react";
import { runRiskAnalysis } from "../services/riskService";

export default function RiskAnalysis() {
  const [segment, setSegment] = useState("Link 42");
  const [riskScore, setRiskScore] = useState(0);
  const [riskLevel, setRiskLevel] = useState("LOW");
  const [recommendation, setRecommendation] = useState("");
  const [hazards, setHazards] = useState<string[]>([]);

  const handleRisk = async () => {
    try {
      const linkId = Number(segment.split(" ")[1]);

      const payload = {
        LINK_ID: linkId,
        hour: 8,
        minute: 30,
        day_of_week: 1,
        lane: 3,
        vehicles: 300,
        speed_arith: 60,
        speed_harm: 58,
        speed_delta: 2,
        queue_delay: 12,
      };

      const result = await runRiskAnalysis(payload);

      setRiskScore(result.risk_score);
      setRiskLevel(result.risk_level);
      setRecommendation(result.recommendation);

      const detectedHazards: string[] = [];

      if (payload.vehicles > 250)
        detectedHazards.push("High Traffic Volume");

      if (payload.queue_delay > 15)
        detectedHazards.push("Queue Formation Detected");

      if (payload.speed_arith < 40)
        detectedHazards.push("Sudden Speed Drop");

      if (result.risk_score > 6)
        detectedHazards.push("Elevated Accident Probability");

      if (payload.lane <= 2)
        detectedHazards.push("Lane Imbalance");

      if (detectedHazards.length === 0)
        detectedHazards.push("No significant hazards detected");

      setHazards(detectedHazards);
    } catch (error) {
      console.error(error);
      alert("Risk analysis failed");
    }
  };

  return (
    <Layout>
      <div className="grid grid-cols-[2fr_1fr] gap-5 min-h-[82vh]">

        {/* LEFT SIDE */}

        <div className="space-y-5">

          {/* Analyzer */}

          <div className="bg-white rounded-3xl p-5 shadow-sm">

            <h1 className="text-3xl font-bold mb-3">
              Network Risk Analyzer
            </h1>

            <p className="text-gray-500 mb-5">
              Predict accident risks across the network.
            </p>

            <select
              value={segment}
              onChange={(e) => setSegment(e.target.value)}
              className="w-full border p-4 rounded-2xl mb-5"
            >
              {Array.from({ length: 65 }, (_, i) => (
                <option key={i}>
                  Link {i + 1}
                </option>
              ))}
            </select>

            <button
              onClick={handleRisk}
              className="w-full bg-[#625ca8] text-white py-4 rounded-2xl font-semibold"
            >
              Analyze Risk
            </button>
          </div>

          {/* Hazard + Heatmap */}

          <div className="bg-white rounded-3xl p-5 shadow-sm">

            <h1 className="text-2xl font-bold mb-4">
              Hazard Trigger Board
            </h1>

            <div className="border rounded-2xl p-4 mb-5">

              <h2 className="font-bold text-lg mb-3">
                {segment}
              </h2>

              <ul className="space-y-2">

                {hazards.map((hazard, index) => (
                  <li key={index}>
                    • {hazard}
                  </li>
                ))}

              </ul>

            </div>

            {/* HEATMAP */}

            <h1 className="text-2xl font-bold mb-1">
              Network Risk Heatmap
            </h1>

            <p className="text-gray-500 mb-4">
              Real-time accident risk distribution.
            </p>

            <div className="grid grid-cols-5 gap-2">

              {Array.from({ length: 15 }, (_, i) => {
                const value = Math.random() * 10;

                let bg = "bg-green-500";

                if (value > 6) bg = "bg-red-500";
                else if (value > 3) bg = "bg-yellow-400";

                return (
                  <div
                    key={i}
                    className={`${bg} rounded-xl p-3 text-center text-white`}
                  >
                    <h2 className="font-semibold text-sm">
                      Link {i + 1}
                    </h2>

                    <p className="text-xl font-bold mt-1">
                      {value.toFixed(1)}
                    </p>
                  </div>
                );
              })}

            </div>

            {/* Legend */}

            <div className="flex justify-center gap-6 mt-4 text-sm">

              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-green-500"></div>
                Low
              </div>

              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-yellow-400"></div>
                Medium
              </div>

              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-red-500"></div>
                High
              </div>

            </div>

          </div>

        </div>

        {/* RIGHT SIDE */}

        <div className="space-y-4">

          {/* Risk Status */}

          <div className="bg-white rounded-3xl p-5 shadow-sm">

            <h1 className="text-2xl font-bold mb-5">
              Risk Analysis Status
            </h1>

            <div className="flex justify-between items-center border-b pb-4 mb-4">

              <span className="font-semibold text-lg">
                Risk Score
              </span>

              <span className="text-3xl font-bold">
                {riskScore}
              </span>

            </div>

            <div
              className={`rounded-2xl p-4 text-center text-xl font-bold text-white mb-4
              ${
                riskLevel === "HIGH"
                  ? "bg-red-500"
                  : riskLevel === "MEDIUM"
                  ? "bg-yellow-500"
                  : "bg-green-500"
              }`}
            >
              {riskLevel} RISK
            </div>

            <div className="grid grid-cols-3 gap-2">

              <div className="bg-green-100 rounded-xl p-3 text-center">
                🟢
                <p className="font-semibold">Low</p>
                <p className="text-xs">0-3</p>
              </div>

              <div className="bg-yellow-100 rounded-xl p-3 text-center">
                🟡
                <p className="font-semibold">Medium</p>
                <p className="text-xs">3-6</p>
              </div>

              <div className="bg-red-100 rounded-xl p-3 text-center">
                🔴
                <p className="font-semibold">High</p>
                <p className="text-xs">6-10</p>
              </div>

            </div>

          </div>

          {/* Recommendation */}

          <div className="bg-white rounded-3xl p-5 shadow-sm">

            <h1 className="text-2xl font-bold mb-4">
              AI Recommendation
            </h1>

            <p>{recommendation}</p>

          </div>

          {/* Safety Actions */}

          <div className="bg-white rounded-3xl p-5 shadow-sm">

            <h1 className="text-2xl font-bold mb-4">
              Safety Actions
            </h1>

            <ul className="space-y-2">
              <li>🚦 Adaptive Signal Control</li>
              <li>🛣 Shoulder Lane Activation</li>
              <li>🚍 Increase Transit Frequency</li>
              <li>⚡ Dynamic Speed Management</li>
            </ul>

          </div>

        </div>

      </div>
    </Layout>
  );
}