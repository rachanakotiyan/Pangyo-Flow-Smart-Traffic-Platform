import {
  LayoutDashboard,
  Brain,
  LineChart,
  AlertTriangle,
  Search,
  FlaskConical,
  Bot,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const menuItems = [
  {
    title: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    title: "AI Prediction",
    path: "/prediction",
    icon: Brain,
  },
  {
    title: "Forecasting",
    path: "/forecasts",
    icon: LineChart,
  },
  {
    title: "Risk Analysis",
    path: "/risk-analysis",
    icon: AlertTriangle,
  },
  {
    title: "Explainable AI",
    path: "/explainability",
    icon: Search,
  },
  {
    title: "Simulation Console",
    path: "/simulation",
    icon: FlaskConical,
  },
  {
    title: "AI Copilot",
    path: "/copilot",
    icon: Bot,
  },
];

export default function Sidebar() {
  return (
    <aside className="w-[240px] min-h-screen bg-[#5A5595] text-white p-5 rounded-r-[40px]">

      <div className="mb-12">
        <h1 className="text-4xl font-bold">
          Pangyo Flow
        </h1>

        <p className="text-purple-200 text-sm mt-2">
          Smart Traffic Platform
        </p>
      </div>

      <nav className="flex flex-col gap-4">

        {menuItems.map((item) => (
          <NavLink
            key={item.title}
            to={item.path}
            className={({ isActive }) =>
              `
              flex items-center gap-4 p-4 rounded-2xl transition-all
              border border-white/20

              ${
                isActive
                  ? "bg-white text-[#5A5595] font-semibold"
                  : "hover:bg-white/10"
              }
              `
            }
          >
            <item.icon size={26} />

            <span className="text-lg">
              {item.title}
            </span>

          </NavLink>
        ))}

      </nav>

    </aside>
  );
}