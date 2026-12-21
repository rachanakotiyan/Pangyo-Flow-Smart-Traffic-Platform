import { useLocation } from "react-router-dom";
import { Database } from "lucide-react";

const pageCopy: Record<string, { title: string; description: string }> = {
  "/": {
    title: "Traffic Overview",
    description: "A measured view of traffic patterns across Pangyo Techno Valley.",
  },
  "/prediction": {
    title: "Network Monitor",
    description: "Inspect observed conditions and lane-level forecasts for a selected moment.",
  },
  "/forecasts": {
    title: "Traffic Forecast",
    description: "Compare model forecasts with readings recorded later in the dataset.",
  },
  "/risk-analysis": {
    title: "Risk Analysis",
    description: "Review proxy risk signals by lane; these are not incident probabilities.",
  },
  "/explainability": {
    title: "Model Explainability",
    description: "Inspect grouped feature contributions for one selected prediction.",
  },
  "/simulation": {
    title: "Scenario Simulator",
    description: "Change one lane's current reading and compare its resulting forecast.",
  },
  "/copilot": {
    title: "Traffic Assistant",
    description: "Ask concise questions about the available Pangyo dataset.",
  },
};

export default function Navbar() {
  const { pathname } = useLocation();
  const copy = pageCopy[pathname] ?? pageCopy["/"];

  return (
    <header className="page-header">
      <div>
        <p className="eyebrow">Pangyo Techno Valley · Mobility research</p>
        <h1 className="page-title">{copy.title}</h1>
        <p className="page-description">{copy.description}</p>
      </div>
      <div className="dataset-badge" aria-label="Historical dataset, July 1 to 14, 2024">
        <Database size={14} strokeWidth={1.8} />
        <span>Historical sample</span>
        <span className="numeric">01–14 Jul 2024</span>
      </div>
    </header>
  );
}
