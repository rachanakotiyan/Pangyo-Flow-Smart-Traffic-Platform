from typing import Literal

from fastapi import FastAPI
from pydantic import BaseModel, Field
from fastapi.middleware.cors import CORSMiddleware

import pandas as pd
import numpy as np
import joblib
import lightgbm
import os
from dotenv import load_dotenv
import google.generativeai as genai


load_dotenv()

genai.configure(
    api_key=os.getenv("GEMINI_API_KEY")
)

model = genai.GenerativeModel(
    "gemini-2.5-flash"
)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load models
import joblib

speed_model = joblib.load("models/speed_model.pkl")

delay_model = joblib.load(
    "models/queue_delay_model.pkl"
)

risk_model = joblib.load(
    "models/accident_risk_model.pkl"
)

congestion_model = joblib.load(
    "models/congestion_model.pkl"
)


@app.get("/")
def home():
    return {"message": "Pangyo Flow Backend Running 🚀"}

DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday",
        "Friday", "Saturday", "Sunday"]

CONGESTION_LABELS = {0: "LOW", 1: "HIGH"}


class TrafficInput(BaseModel):
    LINK_ID: int = Field(ge=1, le=65)
    lane: int = Field(ge=1, le=6, description="Lane number, not lane count")
    vehicles: int = Field(ge=0, le=10000)
    speed_arith: float = Field(ge=0, le=250, allow_inf_nan=False)
    speed_harm: float = Field(ge=0, le=250, allow_inf_nan=False)
    speed_delta: float = Field(ge=-250, le=250, allow_inf_nan=False)
    queue_delay: float = Field(ge=0, le=1440, allow_inf_nan=False)


class PredictInput(TrafficInput):
    day_of_week: Literal["Monday", "Tuesday", "Wednesday", "Thursday",
                         "Friday", "Saturday", "Sunday"]
    minute: int = Field(ge=0, le=1439, description="Minute of the day")


class RiskInput(TrafficInput):
    day_of_week: int = Field(ge=0, le=6)
    hour: int = Field(ge=0, le=23)
    minute: int = Field(ge=0, le=59)


class ExplainInput(TrafficInput):
    day_of_week: int = Field(default=0, ge=0, le=6)
    hour: int = Field(default=9, ge=0, le=23)
    minute: int = Field(default=0, ge=0, le=59)


class ForecastInput(BaseModel):
    LINK_ID: int = Field(ge=1, le=65)
    hours: int = Field(ge=1, le=12)


class CopilotInput(BaseModel):
    question: str = Field(min_length=1, max_length=2000)


def build_features(data: TrafficInput, day_of_week: int, hour: int, minute: int):
    """One place for feature engineering, shared by all endpoints."""
    return pd.DataFrame([{
        "LINK_ID": data.LINK_ID,
        "DAY": 1,
        "hour": hour,
        "minute": minute,
        "day_of_week": day_of_week,
        "is_weekend": int(day_of_week in (5, 6)),
        "lane": data.lane,
        "vehicles": data.vehicles,
        "speed_arith": data.speed_arith,
        "speed_harm": data.speed_harm,
        "speed_delta": data.speed_delta,
        "queue_delay": data.queue_delay,
        "peak_am": int(7 <= hour <= 10),
        "peak_pm": int(17 <= hour <= 20),
        # TODO: placeholders until real history is available (SQLite step)
        "speed_lag_1": data.speed_arith,
        "speed_lag_3": data.speed_arith - 2,
        "speed_lag_12": data.speed_arith - 5,
    }])


@app.post("/predict")
def predict(data: PredictInput):

    df = build_features(
        data, DAYS.index(data.day_of_week), data.minute // 60, data.minute % 60
    )

    print("Running speed model...")
    speed = speed_model.predict(df[[
    'LINK_ID',
    'DAY',
    'hour',
    'minute',
    'day_of_week',
    'is_weekend',
    'lane',
    'vehicles',
    'queue_delay',
    'peak_am',
    'peak_pm',
    'speed_lag_1',
    'speed_lag_3',
    'speed_lag_12'
    ]])[0]

    print("Running delay model...")

    delay = delay_model.predict(df[[
    'LINK_ID',
    'DAY',
    'hour',
    'minute',
    'day_of_week',
    'is_weekend',
    'lane',
    'vehicles',
    'speed_harm',
    'speed_arith',
    'speed_delta',
    'peak_am',
    'peak_pm',
    'speed_lag_1',
    'speed_lag_3',
    'speed_lag_12'
    ]])[0]

    print("Running risk model...")

    risk = risk_model.predict(df[[
    'LINK_ID',
    'lane',
    'vehicles',
    'speed_arith',
    'speed_harm',
    'speed_delta',
    'queue_delay',
    'hour',
    'minute',
    'DAY',
    'day_of_week',
    'peak_am',
    'peak_pm',
    'speed_lag_1',
    'speed_lag_3',
    'speed_lag_12'
    ]])[0]

    print("Running congestion model...")
    congestion = congestion_model.predict(df[[
    'LINK_ID',
    'DAY',
    'hour',
    'minute',
    'day_of_week',
    'is_weekend',
    'lane',
    'vehicles',
    'speed_arith',
    'speed_harm',
    'queue_delay',
    'peak_am',
    'peak_pm',
    'speed_delta',
    'speed_lag_1',
    'speed_lag_3',
    'speed_lag_12'
    ]])[0]

    return {
        "predicted_speed": round(float(speed), 2),
        "queue_delay": round(float(delay), 2),
        "accident_risk": round(float(risk), 2),
        "congestion_status": CONGESTION_LABELS[int(congestion)]
    }

print("Running forecast model...")
@app.post("/forecast")
def forecast(data: ForecastInput):

    link_id = data.LINK_ID
    forecast_hours = data.hours

    forecasts = []

    current_speed = 75

    for i in range(forecast_hours):

        features = pd.DataFrame([{
            "LINK_ID": link_id,
            "lane": 3,
            "vehicles": 180 + i * 10,
            "queue_delay": 12,
            "hour": 8 + i,
            "minute": 0,
            "DAY": 1,
            "day_of_week": 1,
            "is_weekend": 0,
            "peak_am": int(7 <= 8 + i <= 10),
            "peak_pm": int(17 <= 8 + i <= 20),
            "speed_lag_1": current_speed,
            "speed_lag_3": current_speed - 2,
            "speed_lag_12": current_speed - 5
        }])

        # LightGBM matches columns by position, so use the training order
        predicted = speed_model.predict(features[speed_model.feature_name_])[0]

        forecasts.append({
            "hour": f"{8+i}:00",
            "speed": round(float(predicted), 2)
        })

        current_speed = predicted

    return forecasts
@app.post("/risk-analysis")
def risk_analysis(data: RiskInput):

    df = build_features(data, data.day_of_week, data.hour, data.minute)

    risk = risk_model.predict(df[[
        'LINK_ID',
        'lane',
        'vehicles',
        'speed_arith',
        'speed_harm',
        'speed_delta',
        'queue_delay',
        'hour',
        'minute',
        'DAY',
        'day_of_week',
        'peak_am',
        'peak_pm',
        'speed_lag_1',
        'speed_lag_3',
        'speed_lag_12'
    ]])[0]

    if risk < 3:
        level = "LOW"
        recommendation = "Traffic conditions are safe."

    elif risk < 6:
        level = "MEDIUM"
        recommendation = "Monitor congestion and optimize signals."

    else:
        level = "HIGH"
        recommendation = "Deploy emergency traffic measures immediately."

    return {
        "risk_score": round(float(risk), 2),
        "risk_level": level,
        "recommendation": recommendation
    }
FEATURE_GROUPS = {
    "Speed": ["speed_arith", "speed_harm", "speed_delta",
              "speed_lag_1", "speed_lag_3", "speed_lag_12"],
    "Vehicles": ["vehicles"],
    "Queue delay": ["queue_delay"],
    "Lane": ["lane"],
    "Road segment": ["LINK_ID"],
    "Time and day": ["DAY", "hour", "minute", "day_of_week",
                     "is_weekend", "peak_am", "peak_pm"],
}


@app.post("/explain")
def explain_prediction(data: ExplainInput):
    """Per-feature SHAP contributions for the accident risk model."""

    df = build_features(data, data.day_of_week, data.hour, data.minute)
    names = risk_model.feature_name_
    # One value per feature, plus the base value in the last column
    values = risk_model.predict(df[names], pred_contrib=True)[0]
    contrib = dict(zip(names, values[:-1]))

    grouped = {
        label: float(sum(contrib.get(f, 0) for f in cols))
        for label, cols in FEATURE_GROUPS.items()
    }
    ranked = sorted(grouped.items(), key=lambda kv: abs(kv[1]), reverse=True)
    base = float(values[-1])
    score = float(values.sum())

    return {
        "importance": [
            {"feature": k, "importance": round(v, 3)} for k, v in ranked
        ],
        "base_value": round(base, 2),
        "prediction": round(score, 2),
        "summary": (
            f"Predicted accident risk is {score:.2f}, against a model baseline "
            f"of {base:.2f}. The largest factor for this input is {ranked[0][0]}."
        ),
        "drivers": [
            f"{k} {'raised' if v > 0 else 'lowered'} the risk by {abs(v):.2f}"
            for k, v in ranked[:3] if abs(v) >= 0.005
        ],
    }


@app.post("/copilot")
def copilot(data: CopilotInput):

    question = data.question

    prompt = f"""
    You are Pangyo Flow AI Copilot.

    You are an intelligent traffic management assistant.

    Answer only traffic-related questions.

    Context:
    - System predicts congestion.
    - System predicts accident risk.
    - System predicts traffic speed.
    - System forecasts queue delays.
    - System provides explainable AI insights.

    User Question:
    {question}

    Provide concise professional answers.
    """

    try:

        response = model.generate_content(prompt)

        return {
            "response": response.text
        }

    except Exception as e:

        return {
            "response":
            f"AI service error: {str(e)}"
        }