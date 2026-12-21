import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import Predictor from "./pages/Predictor";
import Forecasts from "./pages/Forecasts";
import RiskAnalysis from "./pages/RiskAnalysis";
import Explainability from "./pages/Explainability";
import Simulator from "./pages/Simulator";
import Copilot from "./pages/Copilot";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/workspace" element={<Dashboard />} />
        <Route path="/workspace/prediction" element={<Predictor />} />
        <Route path="/workspace/forecasts" element={<Forecasts />} />
        <Route path="/workspace/risk-analysis" element={<RiskAnalysis />} />
        <Route path="/workspace/explainability" element={<Explainability />} />
        <Route path="/workspace/simulation" element={<Simulator />} />
        <Route path="/workspace/copilot" element={<Copilot />} />

        <Route path="/prediction" element={<Navigate to="/workspace/prediction" replace />} />
        <Route path="/forecasts" element={<Navigate to="/workspace/forecasts" replace />} />
        <Route path="/risk-analysis" element={<Navigate to="/workspace/risk-analysis" replace />} />
        <Route path="/explainability" element={<Navigate to="/workspace/explainability" replace />} />
        <Route path="/simulation" element={<Navigate to="/workspace/simulation" replace />} />
        <Route path="/copilot" element={<Navigate to="/workspace/copilot" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
