"""Pangyo Flow API.

Models and feature code come from ml/ (shared with training), and recent
history for the lag features is read from SQLite (see ml/load_data.py).
"""
import json
import logging
import os
import sqlite3
import sys
from contextlib import closing
from pathlib import Path
from typing import Literal, Optional

import joblib
import pandas as pd
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BASE = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE / "ml"))
import features as F  # noqa: E402

load_dotenv()
log = logging.getLogger("pangyo")

DB_PATH = Path(os.getenv("PANGYO_DB", BASE / "data" / "pangyo.db"))
MODELS_DIR = BASE / "models"
META = json.load(open(MODELS_DIR / "meta.json"))
METRICS = json.load(open(MODELS_DIR / "metrics.json"))
FEATS = META["features"]
HORIZONS = list(F.HORIZONS)                      # [5, 15, 30, 60]
FREE_FLOW = {(r["LINK_ID"], r["lane"]): r["free_flow"]
             for r in META["free_flow"]}
N_LINKS = max(k[0] for k in FREE_FLOW)
BASE_TS = pd.Timestamp("2024-07-01")
STEPS_PER_DAY = 288

MODELS = {}
for m in HORIZONS:
    for kind in ("speed", "delay", "congestion"):
        MODELS[f"{kind}_{m}min"] = joblib.load(MODELS_DIR / f"{kind}_{m}min.joblib")
MODELS["risk_index_15min"] = joblib.load(MODELS_DIR / "risk_index_15min.joblib")

app = FastAPI(title="Pangyo Flow API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[o.strip() for o in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173").split(",")],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)


# ----------------------------------------------------------------- schemas
class Scenario(BaseModel):
    LINK_ID: int = Field(ge=1, le=N_LINKS)
    lane: int = Field(ge=1, le=6)
    day: int = Field(ge=1, le=14, description="Day of the dataset (1 = Mon 1 Jul 2024)")
    minute: int = Field(ge=0, le=1439, description="Minute of the day")


class Overrides(BaseModel):
    vehicles: Optional[int] = Field(None, ge=0, le=2000)
    speed_arith: Optional[float] = Field(None, ge=0, le=300, allow_inf_nan=False)
    queue_delay: Optional[float] = Field(None, ge=0, le=3600, allow_inf_nan=False)


class PredictInput(Scenario):
    overrides: Optional[Overrides] = None


class RiskInput(BaseModel):
    LINK_ID: int = Field(ge=1, le=N_LINKS)
    day: int = Field(ge=1, le=14)
    minute: int = Field(ge=0, le=1439)


class ExplainInput(Scenario):
    target: Literal["speed_15min", "delay_15min",
                    "congestion_15min", "risk_index_15min"] = "speed_15min"


class CopilotInput(BaseModel):
    question: str = Field(min_length=1, max_length=2000)


# ----------------------------------------------------------------- helpers
def db():
    if not DB_PATH.exists():
        raise HTTPException(
            503, "Database not built. Run: python ml/load_data.py <csv>")
    con = sqlite3.connect(f"file:{DB_PATH}?mode=ro", uri=True)
    con.row_factory = sqlite3.Row
    return con


def kv():
    with closing(db()) as con:
        return {r["key"]: r["value"] for r in con.execute("SELECT * FROM kv")}


def risk_level(x):
    t = kv()
    return ("HIGH" if x >= t["risk_p99"]
            else "MEDIUM" if x >= t["risk_p90"] else "LOW")


def to_step(day, minute):
    return (day - 1) * STEPS_PER_DAY + minute // 5


def timestamp(step):
    return (BASE_TS + pd.Timedelta(minutes=5 * step)).isoformat()


def window(link, lane, step, overrides=None):
    """Last 13 readings up to `step` (needed for the 12-step lag), the
    following hour of actual readings, and the features for `step`."""
    with closing(db()) as con:
        w = pd.read_sql_query(
            "SELECT step, vehicles, speed_arith, speed_harm, queue_delay, "
            "occupancy FROM readings WHERE LINK_ID=? AND lane=? "
            "AND step BETWEEN ? AND ? ORDER BY step",
            con, params=(link, lane, step - 12, step + 12))
    hist = w[w.step <= step].copy()
    if len(hist) < 13 or hist.step.iloc[-1] != step:
        raise HTTPException(
            422, "Not enough history before that time. "
                 "Pick a later time (day 1 starts at 01:00).")
    future = w[w.step > step].set_index("step")

    what_if = False
    if overrides:
        o = overrides.model_dump(exclude_none=True)
        last = hist.index[-1]
        if "speed_arith" in o:
            old, new = hist.at[last, "speed_arith"], o["speed_arith"]
            hist.at[last, "speed_harm"] = (hist.at[last, "speed_harm"] * new / old
                                           if old > 0 else new)
        for k, v in o.items():
            hist.at[last, k] = v
        what_if = bool(o)

    hist["LINK_ID"], hist["lane"] = link, lane
    hist["date"] = BASE_TS + pd.to_timedelta(hist.step * 5, unit="m")
    feats = F.add_features(hist.drop(columns="step")).iloc[[-1]][FEATS]
    return feats, hist.iloc[-1], future, what_if


def status(link, lane, row):
    """Current congestion flag and risk index for one observation."""
    f = pd.DataFrame([{
        "vehicles": row["vehicles"], "speed_arith": row["speed_arith"],
        "speed_harm": row["speed_harm"], "queue_delay": row["queue_delay"],
        "occupancy": row["occupancy"], "free_flow": FREE_FLOW[(link, lane)]}])
    return (bool(F.congestion_flag(f).iloc[0]),
            float(F.risk_index(f, META["risk_scale"]).iloc[0]))


def run(link, lane, day, minute, overrides=None):
    step = to_step(day, minute)
    X, cur, future, what_if = window(link, lane, step, overrides)
    congested, risk_now = status(link, lane, cur)

    forecast = []
    for m in HORIZONS:
        k = F.HORIZONS[m]
        p_cong = float(MODELS[f"congestion_{m}min"].predict_proba(X)[0, 1])
        item = {
            "minutes": m,
            "speed": round(max(0.0, float(MODELS[f"speed_{m}min"].predict(X)[0])), 2),
            "queue_delay": round(max(0.0, float(MODELS[f"delay_{m}min"].predict(X)[0])), 2),
            "congestion_prob": round(p_cong, 3),
            "congested": p_cong >= META["thresholds"][f"congestion_{m}min"],
            "actual_speed": None, "actual_queue_delay": None,
        }
        if not what_if and step + k in future.index:
            a = future.loc[step + k]
            item["actual_speed"] = round(float(a["speed_arith"]), 2)
            item["actual_queue_delay"] = round(float(a["queue_delay"]), 2)
        forecast.append(item)

    risk15 = float(min(10, max(0, MODELS["risk_index_15min"].predict(X)[0])))
    return {
        "scenario": {"LINK_ID": link, "lane": lane, "day": day,
                     "minute": minute // 5 * 5, "timestamp": timestamp(step),
                     "what_if": what_if},
        "current": {
            "speed": round(float(cur["speed_arith"]), 2),
            "vehicles": int(cur["vehicles"]),
            "queue_delay": round(float(cur["queue_delay"]), 2),
            "occupancy": round(float(cur["occupancy"]), 3),
            "congested": congested,
            "risk_index": round(risk_now, 2),
            "free_flow_speed": round(FREE_FLOW[(link, lane)], 1),
        },
        "forecast": forecast,
        "risk_index_15": round(risk15, 2),
        "risk_level": risk_level(risk15),
        "units": {"speed": "km/h", "queue_delay": "seconds"},
    }


# --------------------------------------------------------------- endpoints
@app.get("/")
def home():
    return {"message": "Pangyo Flow API", "docs": "/docs"}


@app.get("/meta")
def meta():
    def pick(k, keys):
        return {x: round(METRICS[k][x], 3) for x in keys}
    return {
        "links": N_LINKS, "lanes": 6, "days": 14, "step_minutes": 5,
        "units": META["units"], "horizons": HORIZONS,
        "split": META["split"],
        "metrics": {
            "speed_15min": pick("speed_15min", [
                "model_mae", "baseline_mae", "seasonal_mae"]),
            "delay_15min": pick("delay_15min", [
                "model_mae", "baseline_mae", "seasonal_mae"]),
            "congestion_15min": pick("congestion_15min", [
                "model_f1", "baseline_f1", "model_auc"]),
        },
    }


@app.post("/predict")
def predict(data: PredictInput):
    return run(data.LINK_ID, data.lane, data.day, data.minute, data.overrides)


@app.post("/forecast")
def forecast(data: Scenario):
    r = run(data.LINK_ID, data.lane, data.day, data.minute)
    return {"scenario": r["scenario"], "current": r["current"],
            "forecast": r["forecast"], "units": r["units"]}


RECOMMENDATIONS = {
    "LOW": "Normal operation. No action needed.",
    "MEDIUM": "Stress is higher than usual for this network. Monitor the link "
              "and consider adaptive signal timing if it keeps rising.",
    "HIGH": "Stress is in the top 1% of this network's history. Consider "
            "intervention such as signal retiming or lane management.",
}


@app.post("/risk-analysis")
def risk_analysis(data: RiskInput):
    lanes, hazards, congestion_seen = [], [], False
    for lane in range(1, 7):
        r = run(data.LINK_ID, lane, data.day, data.minute)
        cur, f15 = r["current"], r["forecast"][1]
        active = cur["vehicles"] > 0
        lanes.append({
            "lane": lane, "active": active,
            "risk_index": r["risk_index_15"], "risk_level": r["risk_level"],
            "speed": cur["speed"], "vehicles": cur["vehicles"],
            "congestion_prob_15": f15["congestion_prob"],
        })
        if active and (cur["congested"] or f15["congested"]):
            congestion_seen = True
        if active and cur["congested"]:
            hazards.append(f"Lane {lane}: speed {cur['speed']:.0f} km/h is below "
                           f"60% of its normal {cur['free_flow_speed']:.0f} km/h")
        if active and not cur["congested"] and f15["congested"]:
            hazards.append(f"Lane {lane}: congestion likely within 15 minutes "
                           f"({f15['congestion_prob']*100:.0f}% probability)")
        if active and r["risk_level"] != "LOW":
            hazards.append(f"Lane {lane}: {r['risk_level'].lower()} risk index "
                           f"({r['risk_index']:.1f}/10)")
    top = max(lanes, key=lambda x: x["risk_index"] if x["active"] else -1)
    level = top["risk_level"]
    if congestion_seen and level == "LOW":
        level = "MEDIUM"   # a congested or soon-congested lane is never "normal"
    return {
        "LINK_ID": data.LINK_ID,
        "risk_index": top["risk_index"], "risk_level": level,
        "recommendation": RECOMMENDATIONS[level],
        "lanes": lanes,
        "hazards": hazards or ["No significant hazards detected"],
        "thresholds": {k: round(v, 2) for k, v in kv().items() if k.startswith("risk_")},
        "note": "The risk index is a proxy built from speed, occupancy and "
                "queue signals, not a measured accident rate. Congestion in "
                "any lane raises the overall level to at least MEDIUM.",
    }


FEATURE_GROUPS = {
    "Current speed": ["speed_arith", "speed_harm"],
    "Recent speed history": ["speed_lag_1", "speed_lag_3", "speed_lag_12",
                             "speed_roll_mean_12"],
    "Vehicles": ["vehicles", "vehicles_lag_1"],
    "Queue delay": ["queue_delay", "queue_lag_1"],
    "Occupancy": ["occupancy"],
    "Lane": ["lane"],
    "Time of day": ["hour", "minute", "peak_am", "peak_pm"],
}
TARGET_UNITS = {"speed_15min": "km/h", "delay_15min": "seconds",
                "congestion_15min": "log-odds", "risk_index_15min": "index points"}


@app.post("/explain")
def explain(data: ExplainInput):
    """SHAP contributions of each feature group to one prediction."""
    X, _, _, _ = window(data.LINK_ID, data.lane, to_step(data.day, data.minute))
    model = MODELS[data.target]
    vals = model.predict(X, pred_contrib=True)[0]       # last value = baseline
    contrib = dict(zip(FEATS, vals[:-1]))
    grouped = {g: float(sum(contrib[c] for c in cols))
               for g, cols in FEATURE_GROUPS.items()}
    ranked = sorted(grouped.items(), key=lambda kv_: abs(kv_[1]), reverse=True)
    unit = TARGET_UNITS[data.target]
    base, total = float(vals[-1]), float(vals.sum())
    return {
        "target": data.target, "unit": unit,
        "base_value": round(base, 2), "prediction": round(total, 2),
        "importance": [{"feature": k, "importance": round(v, 3)} for k, v in ranked],
        "summary": (f"The model's average output is {base:.2f} {unit}; for this "
                    f"input it predicts {total:.2f}. The biggest influence is "
                    f"{ranked[0][0].lower()}."),
        "drivers": [f"{k} {'raised' if v > 0 else 'lowered'} the prediction by "
                    f"{abs(v):.2f} {unit}" for k, v in ranked[:3] if abs(v) >= 0.005],
    }


@app.get("/stats")
def stats():
    with closing(db()) as con:
        links = [dict(r) for r in con.execute(
            "SELECT * FROM link_stats ORDER BY congestion_rate DESC")]
        hourly = [dict(r) for r in con.execute("SELECT * FROM hourly_stats ORDER BY hour")]
    k = kv()
    return {
        "network": {"avg_speed": k["avg_speed"],
                    "avg_queue_delay": k["avg_queue_delay"],
                    "congestion_rate": k["congestion_rate"],
                    "links": len(links)},
        "top_congested_links": links[:5],
        "hourly": hourly,
        "units": META["units"],
    }


# ----------------------------------------------------------------- copilot
GEMINI_KEY = os.getenv("GEMINI_API_KEY")
_gemini = None
if GEMINI_KEY:
    import google.generativeai as genai
    genai.configure(api_key=GEMINI_KEY)
    _gemini = genai.GenerativeModel(os.getenv("GEMINI_MODEL", "gemini-3.5-flash"))


@app.post("/copilot")
def copilot(data: CopilotInput):
    if _gemini is None:
        return {"response": "The AI Copilot is not configured (missing GEMINI_API_KEY)."}
    s = stats()
    worst = ", ".join(f"Link {r['LINK_ID']} ({r['congestion_rate']*100:.1f}%)"
                      for r in s["top_congested_links"])
    busy = max(s["hourly"], key=lambda r: r["avg_vehicles"])["hour"]
    prompt = f"""You are the Pangyo Flow traffic assistant. Answer only
traffic-related questions, concisely and professionally. Use only the facts
below and say so if the data cannot answer the question.

Network facts (simulated Pangyo Techno Valley data, 66 links, 14 days):
- Average speed {s['network']['avg_speed']:.0f} km/h, average queue delay
  {s['network']['avg_queue_delay']:.0f} seconds.
- Congested {s['network']['congestion_rate']*100:.1f}% of the time overall.
- Most congested links: {worst}.
- Busiest hour of the day: {busy}:00. Peaks are 08-10 and 18-20.

Question: {data.question}"""
    try:
        return {"response": _gemini.generate_content(prompt).text}
    except Exception:
        log.exception("Gemini request failed")
        return {"response": "The AI service is unavailable right now. Please try again."}
