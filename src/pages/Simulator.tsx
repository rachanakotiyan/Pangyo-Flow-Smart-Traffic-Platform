import Layout from "../components/Layout";

export default function Simulator() {
  return (
    <Layout>
      <div className="grid grid-cols-3 gap-6">

        {/* LEFT SECTION */}

        <div className="col-span-2 space-y-6">

          <div className="bg-white rounded-3xl p-8 shadow-sm">
            <h1 className="text-3xl font-bold mb-2">
              What-If Simulation Console
            </h1>

            <p className="text-gray-500 mb-8">
              Simulate interventions and observe network impact.
            </p>

            {/* Traffic Density */}

            <div className="mb-8">
              <label className="block text-2xl font-semibold mb-4">
                Traffic Density Increase
              </label>

              <input
                type="range"
                min="0"
                max="100"
                defaultValue="50"
                className="w-full"
              />

              <p className="mt-3 text-lg">
                +50%
              </p>
            </div>

            {/* Lane Closure */}

            <div className="mb-8">
              <h2 className="text-2xl font-semibold mb-4">
                Lane Closures
              </h2>

              <div className="space-y-4 text-lg">

                <label className="flex items-center gap-3">
                  <input type="checkbox" />
                  Close Lane 1
                </label>

                <label className="flex items-center gap-3">
                  <input type="checkbox" />
                  Close Lane 2
                </label>

                <label className="flex items-center gap-3">
                  <input type="checkbox" />
                  Close Shoulder Lane
                </label>

              </div>
            </div>

            {/* Capacity */}

            <div className="mb-8">
              <label className="block text-2xl font-semibold mb-4">
                Capacity Improvement
              </label>

              <input
                type="range"
                min="0"
                max="30"
                defaultValue="15"
                className="w-full"
              />

              <p className="mt-3 text-lg">
                +15%
              </p>
            </div>

            <button className="w-full bg-[#625ca8] text-white py-5 rounded-2xl text-xl font-bold hover:bg-[#4f498e]">
              Run Simulation
            </button>
          </div>

        </div>

        {/* RIGHT SECTION */}

        <div className="space-y-6">

          {/* Comparison */}

          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <h2 className="text-2xl font-bold mb-6">
              Baseline vs Simulated
            </h2>

            <div className="space-y-5">

              <div className="flex justify-between border-b pb-2">
                <span>Speed</span>
                <span>82 → 71 km/h</span>
              </div>

              <div className="flex justify-between border-b pb-2">
                <span>Queue Delay</span>
                <span>12 → 25 min</span>
              </div>

              <div className="flex justify-between border-b pb-2">
                <span>Risk Score</span>
                <span>3.2 → 6.1</span>
              </div>

            </div>
          </div>

          {/* Impact */}

          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <h2 className="text-2xl font-bold mb-6">
              Impact Analysis
            </h2>

            <div className="space-y-5 text-xl">

              <p className="text-red-500 font-bold">
                🟥 Delay +42%
              </p>

              <p className="text-red-500 font-bold">
                🟥 Risk +29%
              </p>

              <p className="text-green-600 font-bold">
                🟩 Capacity +15%
              </p>

            </div>
          </div>

          {/* Planner Recommendation */}

          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <h2 className="text-2xl font-bold mb-6">
              Planner Recommendations
            </h2>

            <ul className="space-y-4 text-lg">

              <li>
                🚦 Activate adaptive signal timing.
              </li>

              <li>
                🛣 Open shoulder lane during peak hours.
              </li>

              <li>
                🚍 Increase public transport frequency.
              </li>

              <li>
                ⚡ Increase capacity by 15%.
              </li>

            </ul>
          </div>

        </div>

      </div>
    </Layout>
  );
}