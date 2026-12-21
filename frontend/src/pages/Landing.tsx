import {
  Activity,
  ArrowRight,
  ChartNoAxesCombined,
  Search,
  ShieldAlert,
} from "lucide-react";
import { Link } from "react-router-dom";

const capabilities = [
  {
    icon: Activity,
    title: "Traffic Analysis",
    description: "Analyses lane-level speed, queue delay and congestion patterns across 66 road segments.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Traffic Forecasting",
    description: "LightGBM models predict speed, queue delay and congestion 5, 15, 30 and 60 minutes ahead.",
  },
  {
    icon: ShieldAlert,
    title: "Risk Analysis",
    description: "Derives a 15-minute traffic risk index from speed dispersion, occupancy, queue delay and speed drop.",
  },
  {
    icon: Search,
    title: "Explainable Predictions",
    description: "Uses SHAP values to show which input feature groups contribute to an individual prediction.",
  },
];

const datasetFacts = [
  { value: "66", label: "Road segments" },
  { value: "6", label: "Lanes" },
  { value: "14", label: "Days of readings" },
  { value: "5 min", label: "Sampling interval" },
  { value: "4", label: "Forecast horizons" },
];

export default function Landing() {
  return (
    <div className="landing-page">
      <header className="landing-nav-wrap">
        <nav className="landing-nav" aria-label="Landing page navigation">
          <Link className="landing-brand" to="/" aria-label="Pangyo Flow home">
            <span className="landing-brand-mark"><Activity size={17} strokeWidth={1.8} /></span>
            <span>Pangyo Flow</span>
          </Link>
          <div className="landing-nav-actions">
            <a href="#about" className="landing-about-link">About</a>
            <Link to="/workspace" className="landing-nav-button">
              Explore Platform <ArrowRight size={14} />
            </Link>
          </div>
        </nav>
      </header>

      <main>
        <section className="landing-hero landing-container">
          <div className="landing-hero-copy">
            <p className="eyebrow">Pangyo Techno Valley · Historical traffic study</p>
            <h1>Understanding how traffic moves.</h1>
            <p className="landing-lede">
              Pangyo Flow is a lane-level traffic forecasting and analytics
              platform that uses historical road data to analyse traffic
              conditions and predict how they may evolve across the Pangyo
              Techno Valley network.
            </p>
            <Link to="/workspace" className="landing-primary-button">
              Explore Pangyo Flow <ArrowRight size={16} />
            </Link>
            <p className="landing-hero-note">
              Historical data · 66 road segments · 6 lanes
            </p>
          </div>

          <div className="landing-visual">
            <div className="landing-visual-heading">
              <span className="eyebrow">Lane-level view</span>
              <span className="mono">SCHEMATIC</span>
            </div>
            <svg
              className="lane-schematic"
              viewBox="0 0 600 340"
              role="img"
              aria-labelledby="lane-title lane-description"
            >
              <title id="lane-title">Six-lane roadway schematic</title>
              <desc id="lane-description">
                A simple six-lane cross-section used to illustrate the platform's
                lane-level analysis. It is not a map of Pangyo roads.
              </desc>
              <rect x="14" y="12" width="572" height="316" rx="5" fill="#eae7dd" />
              <rect x="105" y="48" width="450" height="242" rx="4" fill="#53624b" />
              <line x1="105" y1="48" x2="555" y2="48" stroke="#394a34" strokeWidth="3" />
              <line x1="105" y1="290" x2="555" y2="290" stroke="#394a34" strokeWidth="3" />
              {[1, 2, 3, 4, 5].map((divider) => {
                const y = 48 + divider * (242 / 6);
                return (
                  <line
                    key={divider}
                    x1="105"
                    y1={y}
                    x2="555"
                    y2={y}
                    stroke="#e6e9df"
                    strokeWidth="1.5"
                    strokeDasharray="13 10"
                    opacity="0.8"
                  />
                );
              })}
              {[1, 2, 3, 4, 5, 6].map((lane) => (
                <text
                  key={lane}
                  x="64"
                  y={48 + (lane - 0.5) * (242 / 6) + 4}
                  textAnchor="middle"
                  fill="#53624b"
                  fontSize="12"
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {String(lane).padStart(2, "0")}
                </text>
              ))}
              <text x="105" y="314" fill="#77776c" fontSize="10" fontFamily="Inter, sans-serif">
                LANE CROSS-SECTION · NOT TO SCALE
              </text>
              <text x="555" y="314" textAnchor="end" fill="#77776c" fontSize="10" fontFamily="IBM Plex Mono, monospace">
                6 LANES
              </text>
            </svg>
            <div className="landing-visual-caption">
              <span>Illustrative lane schematic</span>
              <span>Geographic positions are not shown</span>
            </div>
          </div>
        </section>

        <section id="about" className="landing-section landing-container">
          <div className="landing-section-heading">
            <p className="eyebrow">What Pangyo Flow does</p>
            <h2>From observed conditions to interpretable forecasts.</h2>
          </div>
          <div className="capability-grid">
            {capabilities.map(({ icon: Icon, title, description }, index) => (
              <article className="capability-item" key={title}>
                <div className="capability-topline">
                  <span className="capability-icon"><Icon size={19} strokeWidth={1.7} /></span>
                  <span className="mono capability-index">0{index + 1}</span>
                </div>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-section landing-container">
          <div className="snapshot-panel">
            <div className="snapshot-heading">
              <p className="eyebrow">Dataset snapshot</p>
              <p className="snapshot-period">Pangyo Techno Valley · 14 historical days</p>
            </div>
            <div className="snapshot-stats">
              {datasetFacts.map((fact) => (
                <div className="snapshot-stat" key={fact.label}>
                  <span className="snapshot-value">{fact.value}</span>
                  <span className="snapshot-label">{fact.label}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="transparency-note">
            <span className="transparency-rule" />
            <div>
              <p className="transparency-title">A demonstration dataset, clearly labelled.</p>
              <p>
                This project uses historical Pangyo Techno Valley traffic data.
                Congestion and risk are proxy-derived indicators; the dataset
                contains no actual accident or incident records. Results
                demonstrate a forecasting pipeline and are not validated
                real-world traffic performance.
              </p>
            </div>
          </div>
        </section>

        <section className="landing-cta-wrap">
          <div className="landing-cta landing-container">
            <div>
              <p className="eyebrow">Continue to the analysis</p>
              <h2>Explore the traffic network.</h2>
              <p>
                Examine traffic conditions, compare forecasts, analyse risk
                indicators and understand model predictions.
              </p>
            </div>
            <Link to="/workspace" className="landing-cta-button">
              Enter Workspace <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </main>

      <footer className="landing-footer landing-container">
        <span>Pangyo Flow</span>
        <span>Historical urban mobility analysis · Pangyo Techno Valley</span>
      </footer>
    </div>
  );
}
