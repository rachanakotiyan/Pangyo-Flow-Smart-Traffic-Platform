import {
  LayoutDashboard,
  Brain,
  LineChart,
  ShieldAlert,
  Microscope,
  FlaskConical,
  Bot
} from "lucide-react";

const items = [
  { icon: LayoutDashboard, label: "Dashboard" },
  { icon: Brain, label: "Prediction Center" },
  { icon: LineChart, label: "Forecasting" },
  { icon: ShieldAlert, label: "Risk Analysis" },
  { icon: Microscope, label: "Explainable AI" },
  { icon: FlaskConical, label: "Simulation Console" },
  { icon: Bot, label: "AI Copilot" }
];

export default function Sidebar() {
  return (
    <div className="w-72 bg-[#5a5f9f] text-white min-h-screen p-6">

      <h1 className="text-4xl font-bold mb-10">
        Pangyo Flow
      </h1>

      <div className="space-y-4">
        {items.map((item) => (
          <div
            key={item.label}
            className="flex items-center gap-3 p-4 rounded-2xl hover:bg-white/20 cursor-pointer"
          >
            <item.icon />
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}