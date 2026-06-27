import { BrowserRouter, Routes, Route } from "react-router-dom";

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
        <Route path="/" element={<Dashboard />} />

        <Route
          path="/prediction"
          element={<Predictor />}
        />

        <Route
          path="/forecasts"
          element={<Forecasts />}
        />

        <Route
          path="/risk-analysis"
          element={<RiskAnalysis />}
        />

        <Route
          path="/explainability"
          element={<Explainability />}
        />

        <Route
          path="/simulation"
          element={<Simulator />}
        />

        <Route
          path="/copilot"
          element={<Copilot />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;