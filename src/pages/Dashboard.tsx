import Layout from "../components/Layout";

export default function Dashboard() {
  return (
    <Layout>

      {/* KPI Cards */}

      <div className="grid grid-cols-4 gap-5 mb-5">

        <div className="bg-white rounded-3xl p-5 shadow-sm">
          <p className="text-gray-500">Average Speed</p>
          <h2 className="text-3xl font-bold mt-3">83 km/h</h2>
        </div>

        <div className="bg-white rounded-3xl p-5 shadow-sm">
          <p className="text-gray-500">Average Queue Delay</p>
          <h2 className="text-3xl font-bold mt-3">12 min</h2>
        </div>

        <div className="bg-white rounded-3xl p-5 shadow-sm">
          <p className="text-gray-500">High Risk Segments</p>
          <h2 className="text-3xl font-bold mt-3">7</h2>
        </div>

        <div className="bg-white rounded-3xl p-5 shadow-sm">
          <p className="text-gray-500">AI Confidence</p>
          <h2 className="text-3xl font-bold mt-3">94%</h2>
        </div>

      </div>

      {/* Heatmap + Peak Clock */}

      <div className="grid grid-cols-2 gap-5 mb-5">

        <div className="bg-white rounded-3xl p-6 shadow-sm">

          <h2 className="text-2xl font-bold mb-2">
            Network Congestion Heatmap
          </h2>

          <p className="text-gray-500 mb-5">
            Congestion hotspots across 65 road segments.
          </p>

          <div className="h-60 rounded-3xl bg-gradient-to-r from-green-300 via-yellow-300 to-red-300 flex items-center justify-center">

            <h3 className="text-4xl font-bold">
              Digital Twin Preview
            </h3>

          </div>

          <button className="mt-5 bg-[#5A5595] text-white px-8 py-3 rounded-2xl">
            Open Full Digital Twin
          </button>

        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm">

          <h2 className="text-2xl font-bold mb-6">
            Peak Traffic Clock
          </h2>

          <div className="flex justify-center items-center h-[300px]">

            <div className="w-56 h-56 rounded-full border-[18px] border-[#6B64AF] flex flex-col justify-center items-center">

              <h1 className="text-6xl font-bold">
                18:00
              </h1>

              <p className="text-gray-500 mt-2">
                Evening Peak
              </p>

            </div>

          </div>

        </div>

      </div>

      {/* Bottom Cards */}

      <div className="grid grid-cols-2 gap-5">

        <div className="bg-white rounded-3xl p-8 shadow-sm">

          <h2 className="text-2xl font-bold mb-3">
            Live Safety Alerts
          </h2>

          <p className="text-gray-500">
            Monitor critical network alerts and hazards.
          </p>

        </div>

        <div className="bg-white rounded-3xl p-8 shadow-sm">

          <h2 className="text-2xl font-bold mb-3">
            AI Executive Summary
          </h2>

          <p className="text-gray-500">
            AI-generated network overview and recommendations.
          </p>

        </div>

      </div>

    </Layout>
  );
}