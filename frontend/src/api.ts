import axios from "axios";

const API = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

export type Scenario = {
  LINK_ID: number;
  lane: number;
  day: number;
  minute: number;
};

export type Overrides = {
  vehicles?: number;
  speed_arith?: number;
  queue_delay?: number;
};

export type Current = {
  speed: number;
  vehicles: number;
  queue_delay: number;
  occupancy: number;
  congested: boolean;
  risk_index: number;
  free_flow_speed: number;
};

export type Horizon = {
  minutes: number;
  speed: number;
  queue_delay: number;
  congestion_prob: number;
  congested: boolean;
  actual_speed: number | null;
  actual_queue_delay: number | null;
};

export type PredictResult = {
  scenario: Scenario & { timestamp: string; what_if: boolean };
  current: Current;
  forecast: Horizon[];
  risk_index_15: number;
  risk_level: string;
};

export type ForecastResult = Pick<PredictResult, "scenario" | "current" | "forecast">;

export type LaneRisk = {
  lane: number;
  active: boolean;
  risk_index: number;
  risk_level: string;
  speed: number;
  vehicles: number;
  congestion_prob_15: number;
};

export type RiskResult = {
  LINK_ID: number;
  risk_index: number;
  risk_level: string;
  recommendation: string;
  lanes: LaneRisk[];
  hazards: string[];
  thresholds: Record<string, number>;
  note: string;
};

export type ExplainTarget =
  | "speed_15min"
  | "delay_15min"
  | "congestion_15min"
  | "risk_index_15min";

export type ExplainResult = {
  target: ExplainTarget;
  unit: string;
  base_value: number;
  prediction: number;
  importance: { feature: string; importance: number }[];
  summary: string;
  drivers: string[];
};

export type LinkStat = {
  LINK_ID: number;
  avg_speed: number;
  avg_queue_delay: number;
  congestion_rate: number;
  avg_risk: number;
};

export type StatsResult = {
  network: {
    avg_speed: number;
    avg_queue_delay: number;
    congestion_rate: number;
    links: number;
  };
  top_congested_links: LinkStat[];
  hourly: {
    hour: number;
    avg_speed: number;
    avg_vehicles: number;
    congestion_rate: number;
  }[];
};

export type MetaResult = {
  links: number;
  metrics: {
    speed_15min: { model_mae: number; baseline_mae: number; seasonal_mae: number };
    delay_15min: { model_mae: number; baseline_mae: number; seasonal_mae: number };
    congestion_15min: { model_f1: number; baseline_f1: number; model_auc: number };
  };
};

export const predict = (s: Scenario, overrides?: Overrides) =>
  axios.post<PredictResult>(`${API}/predict`, { ...s, overrides }).then((r) => r.data);

export const forecast = (s: Scenario) =>
  axios.post<ForecastResult>(`${API}/forecast`, s).then((r) => r.data);

export const riskAnalysis = (s: Pick<Scenario, "LINK_ID" | "day" | "minute">) =>
  axios.post<RiskResult>(`${API}/risk-analysis`, s).then((r) => r.data);

export const explain = (s: Scenario, target: ExplainTarget) =>
  axios.post<ExplainResult>(`${API}/explain`, { ...s, target }).then((r) => r.data);

export const getStats = () => axios.get<StatsResult>(`${API}/stats`).then((r) => r.data);

export const getMeta = () => axios.get<MetaResult>(`${API}/meta`).then((r) => r.data);

export const askCopilot = (question: string) =>
  axios.post<{ response: string }>(`${API}/copilot`, { question }).then((r) => r.data);

/** Turn any request failure into a message a person can read. */
export function errorMessage(e: unknown): string {
  if (axios.isAxiosError(e)) {
    if (!e.response) return "Cannot reach the API. Is the backend running?";
    const d = e.response.data?.detail;
    if (typeof d === "string") return d;
    if (Array.isArray(d) && d[0]?.msg) return `Invalid input: ${d[0].msg}`;
  }
  return "Something went wrong. Please try again.";
}

export const fmtTime = (minute: number) =>
  `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;

export const dayLabel = (day: number) => {
  const d = new Date(Date.UTC(2024, 6, day));
  const wd = d.toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" });
  return `Day ${day} (${wd} ${day} Jul)`;
};

export const LEVEL_STYLE: Record<string, string> = {
  LOW: "bg-green-100 text-green-700",
  MEDIUM: "bg-amber-100 text-amber-700",
  HIGH: "bg-red-100 text-red-700",
};
