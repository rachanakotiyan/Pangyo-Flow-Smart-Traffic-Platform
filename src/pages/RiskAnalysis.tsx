import Layout from "../components/Layout";

const risks = [
  { link: "Link 42", risk: 8.1, status: "Critical" },
  { link: "Link 17", risk: 7.3, status: "Warning" },
  { link: "Link 58", risk: 6.8, status: "Warning" },
  { link: "Link 11", risk: 2.1, status: "Low" },
];

export default function RiskAnalysis() {
  return (
    <Layout>
      <div className="grid grid-cols-3 gap-6">

        {/* Left */}

        <div className="col-span-2 space-y-6">

          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <h1 className="text-3xl font-bold mb-2">
              Network Risk Heatmap
            </h1>

            <p className="text-gray-500 mb-6">
              Accident risk across the entire network.
            </p>

            <div className="h-96 rounded-3xl bg-gradient-to-r from-green-400 via-yellow-300 to-red-400 flex items-center justify-center">
              <h2 className="text-5xl font-bold">
                Risk Heatmap
              </h2>
            </div>

            <div className="flex gap-6 mt-6 text-lg">
              <span>🟢 Low (0-3)</span>
              <span>🟡 Medium (3-6)</span>
              <span>🔴 High (6-10)</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <h1 className="text-3xl font-bold mb-6">
              Hazard Trigger Board
            </h1>

            <div className="space-y-4">

              <div className="border rounded-2xl p-4">
                <h2 className="font-bold text-xl">
                  Link 42
                </h2>

                <ul className="mt-2 space-y-1">
                  <li>• High Speed Variance</li>
                  <li>• Queue Tail Formation</li>
                </ul>
              </div>

              <div className="border rounded-2xl p-4">
                <h2 className="font-bold text-xl">
                  Link 17
                </h2>

                <ul className="mt-2 space-y-1">
                  <li>• Sudden Speed Drop</li>
                  <li>• Lane Imbalance</li>
                </ul>
              </div>

            </div>
          </div>
        </div>

        {/* Right */}

        <div className="space-y-6">

          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <h1 className="text-2xl font-bold mb-4">
              High Risk Segments
            </h1>

            <div className="space-y-4">

              {risks.map((r) => (
                <div
                  key={r.link}
                  className="flex justify-between border-b pb-2"
                >
                  <span>{r.link}</span>

                  <span>{r.risk}</span>

                  <span
                    className={
                      r.status === "Critical"
                        ? "text-red-500 font-bold"
                        : "text-yellow-600 font-bold"
                    }
                  >
                    {r.status}
                  </span>
                </div>
              ))}

            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <h1 className="text-2xl font-bold mb-4">
              AI Recommendations
            </h1>

            <ul className="space-y-4 text-lg">
              <li>🚦 Activate adaptive signals.</li>
              <li>🛣 Open shoulder lane.</li>
              <li>🚍 Increase public transport frequency.</li>
              <li>⚡ Reduce speed limits during peak hours.</li>
            </ul>
          </div>

        </div>

      </div>
    </Layout>
  );
}