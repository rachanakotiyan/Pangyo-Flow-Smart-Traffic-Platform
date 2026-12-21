import {
  Activity,
  ChartNoAxesCombined,
  FlaskConical,
  LayoutDashboard,
  MessageCircle,
  Search,
  ShieldAlert,
} from "lucide-react";
import { NavLink } from "react-router-dom";

const menuItems = [
  { title: "Overview", path: "/workspace", icon: LayoutDashboard },
  { title: "Network Monitor", path: "/workspace/prediction", icon: Activity },
  { title: "Traffic Forecast", path: "/workspace/forecasts", icon: ChartNoAxesCombined },
  { title: "Risk Analysis", path: "/workspace/risk-analysis", icon: ShieldAlert },
  { title: "Model Explainability", path: "/workspace/explainability", icon: Search },
  { title: "Scenario Simulator", path: "/workspace/simulation", icon: FlaskConical },
  { title: "Traffic Assistant", path: "/workspace/copilot", icon: MessageCircle },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <NavLink to="/workspace" className="brand-lockup" aria-label="Pangyo Flow overview">
        <span className="brand-mark" aria-hidden="true">
          <Activity size={18} strokeWidth={1.8} />
        </span>
        <span>
          <span className="brand-name">Pangyo Flow</span>
          <span className="brand-caption">Traffic observatory</span>
        </span>
      </NavLink>

      <p className="nav-heading">Workspace</p>
      <nav className="sidebar-nav" aria-label="Main navigation">
        {menuItems.map(({ title, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/workspace"}
            className={({ isActive }) =>
              `nav-link${isActive ? " active" : ""}`
            }
          >
            <Icon size={16} strokeWidth={1.8} aria-hidden="true" />
            <span>{title}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-foot">
        <span className="eyebrow">Dataset</span>
        <p>Historical Pangyo readings</p>
        <span className="mono">14 days · 5 min interval</span>
      </div>
    </aside>
  );
}
