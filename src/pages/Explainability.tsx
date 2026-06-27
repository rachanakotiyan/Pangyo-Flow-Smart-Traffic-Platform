import Layout from "../components/Layout";

const features = [
  { feature: "Vehicle Density", impact: "+0.62" },
  { feature: "Queue Delay", impact: "+0.54" },
  { feature: "Speed Delta", impact: "+0.48" },
  { feature: "Historical Speed", impact: "+0.35" },
  { feature: "Lane Variance", impact: "+0.29" },
  { feature: "Time of Day", impact: "+0.21" },
];

export default function Explainability() {
  return (
    <Layout>
      <div className="grid grid-cols-3 gap-6">

        {/* Left Section */}

        <div className="col-span-2 space-y-6">

          {/* Global SHAP */}

          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <h1 className="text-3xl font-bold mb-2">
              Global Feature Importance
            </h1>

            <p className="text-gray-500 mb-6">
              SHAP analysis showing overall feature impact.
            </p>

            <div className="space-y-5">

              {features.map((item, index) => (
                <div key={index}>
                  <div className="flex justify-between mb-2">
                    <span className="font-semibold text-lg">
                      {item.feature}
                    </span>

                    <span className="font-bold text-[#625ca8]">
                      {item.impact}
                    </span>
                  </div>

                  <div className="w-full h-5 bg-gray-200 rounded-full">
                    <div
                      className="h-5 rounded-full bg-[#625ca8]"
                      style={{
                        width: `${70 - index * 8}%`,
                      }}
                    />
                  </div>
                </div>
              ))}

            </div>
          </div>

          {/* SHAP Plot Placeholder */}

          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <h1 className="text-3xl font-bold mb-4">
              SHAP Beeswarm Visualization
            </h1>

            <div className="h-96 rounded-3xl bg-gradient-to-r from-blue-100 via-purple-100 to-pink-100 flex items-center justify-center">

              <div className="text-center">
                <h2 className="text-4xl font-bold">
                  SHAP Plot
                </h2>

                <p className="mt-4 text-gray-600">
                  Interactive explainability visualization
                </p>
              </div>

            </div>
          </div>

        </div>

        {/* Right Section */}

        <div className="space-y-6">

          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <h1 className="text-2xl font-bold mb-4">
              Local Explanation
            </h1>

            <p className="mb-4 text-gray-600">
              Why did AI predict high congestion?
            </p>

            <div className="space-y-4">

              <div className="flex justify-between">
                <span>Queue Delay</span>
                <span className="text-red-500 font-bold">
                  +0.62
                </span>
              </div>

              <div className="flex justify-between">
                <span>Vehicle Density</span>
                <span className="text-red-500 font-bold">
                  +0.48
                </span>
              </div>

              <div className="flex justify-between">
                <span>Speed Variance</span>
                <span className="text-red-500 font-bold">
                  +0.31
                </span>
              </div>

              <div className="flex justify-between">
                <span>Historical Speed</span>
                <span className="text-green-500 font-bold">
                  -0.15
                </span>
              </div>

            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <h1 className="text-2xl font-bold mb-4">
              AI Interpretation
            </h1>

            <ul className="space-y-4 text-lg">
              <li>
                🚗 High vehicle density strongly increases congestion.
              </li>

              <li>
                ⏳ Queue delays significantly raise accident risk.
              </li>

              <li>
                ⚡ Sudden speed variations are major safety indicators.
              </li>

              <li>
                🧠 Historical traffic patterns improve prediction stability.
              </li>
            </ul>
          </div>

        </div>

      </div>
    </Layout>
  );
}