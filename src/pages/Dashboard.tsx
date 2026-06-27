import Layout from "../components/Layout";
import StatCard from "../components/StatCard";

export default function Dashboard() {
  return (
    <Layout>
      <div className="space-y-8">

        <div>
          <h1 className="text-4xl font-bold">
            Executive Dashboard
          </h1>

          <p className="text-gray-400 mt-2">
            Real-time AI Powered Traffic Intelligence
          </p>
        </div>

        {/* Top Stats */}

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

          <StatCard
            title="Active Segments"
            value="65"
          />

          <StatCard
            title="Average Speed"
            value="83 km/h"
          />

          <StatCard
            title="High Risk Links"
            value="12"
          />

          <StatCard
            title="AI Confidence"
            value="94%"
          />

        </div>

      </div>
    </Layout>
  );
}