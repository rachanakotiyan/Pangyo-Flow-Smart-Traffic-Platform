from fastapi import FastAPI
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

@app.post("/predict")
def predict(data: dict):

   # Inputs from frontend
    link_id = data["LINK_ID"]
    minute_of_day = data["minute"]

    day_map = {
    "Monday": 0,
    "Tuesday": 1,
    "Wednesday": 2,
    "Thursday": 3,
    "Friday": 4,
    "Saturday": 5,
    "Sunday": 6
    }

    day_of_week = day_map[data["day_of_week"]]

    hour = minute_of_day // 60
    minute = minute_of_day % 60

    is_weekend = 1 if day_of_week in [5, 6] else 0

    peak_am = 1 if 7 <= hour <= 10 else 0
    peak_pm = 1 if 17 <= hour <= 20 else 0
    vehicles = data["vehicles"]
    lane = data["lane"]
    speed_arith = data["speed_arith"]
    speed_harm = data["speed_harm"]
    speed_delta = data["speed_delta"]
    queue_delay = data["queue_delay"]
    sample = {

    "LINK_ID": link_id,
    "DAY": 1,

    "hour": hour,
    "minute": minute,

    "day_of_week": day_of_week,
    "is_weekend": is_weekend,

    "lane": lane,
    "vehicles": vehicles,

    "speed_arith": speed_arith,
    "speed_harm": speed_harm,
    "speed_delta": speed_delta,

    "queue_delay": queue_delay,

    "peak_am": peak_am,
    "peak_pm": peak_pm,

    "speed_lag_1": speed_arith,
    "speed_lag_3": speed_arith - 2,
    "speed_lag_12": speed_arith - 5
    }

    df = pd.DataFrame([sample])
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
        "congestion_status": str(congestion),
        "confidence_score": 94
    }

print("Running forecast model...")
@app.post("/forecast")
def forecast(data: dict):

    link_id = data["LINK_ID"]
    forecast_hours = data["hours"]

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
            "peak_am": 1,
            "peak_pm": 0,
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
def risk_analysis(data: dict):

    sample = {
        "LINK_ID": data["LINK_ID"],
        "DAY": 1,
        "hour": data["hour"],
        "minute": data["minute"],
        "day_of_week": data["day_of_week"],
        "is_weekend": 0,

        "lane": data["lane"],
        "vehicles": data["vehicles"],

        "speed_arith": data["speed_arith"],
        "speed_harm": data["speed_harm"],
        "speed_delta": data["speed_delta"],

        "queue_delay": data["queue_delay"],

        "peak_am": 1 if data["hour"] >= 8 and data["hour"] <= 10 else 0,
        "peak_pm": 1 if data["hour"] >= 17 and data["hour"] <= 19 else 0,

        "speed_lag_1": data["speed_arith"],
        "speed_lag_3": data["speed_arith"] - 2,
        "speed_lag_12": data["speed_arith"] - 5
    }

    df = pd.DataFrame([sample])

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
@app.post("/explain")
def explain_prediction(data: dict):

    vehicles = data["vehicles"]
    speed = data["speed_arith"]
    delay = data["queue_delay"]
    lanes = data["lane"]

    importance = [
        {
            "feature": "Vehicles",
            "importance": min(100, vehicles / 10)
        },

        {
            "feature": "Queue Delay",
            "importance": min(100, delay * 4)
        },

        {
            "feature": "Speed",
            "importance": max(20, 100 - speed)
        },

        {
            "feature": "Lane Count",
            "importance": max(20, 100 - lanes * 15)
        },

        {
            "feature": "Peak Hour",
            "importance": 70
        }
    ]

    summary = ""

    if vehicles > 400:
        summary += (
            "Heavy traffic volume strongly "
            "influenced the prediction. "
        )

    if delay > 15:
        summary += (
            "Long queue delays contributed "
            "significantly. "
        )

    if speed < 40:
        summary += (
            "Reduced speeds indicate "
            "congestion formation. "
        )

    if lanes <= 2:
        summary += (
            "Limited lane capacity increased "
            "network stress. "
        )

    if summary == "":
        summary = (
            "Traffic conditions appear stable "
            "with minimal congestion indicators."
        )

    drivers = []

    if vehicles > 400:
        drivers.append("High Vehicle Density")

    if delay > 15:
        drivers.append("Long Queue Delays")

    if speed < 40:
        drivers.append("Reduced Average Speed")

    if lanes <= 2:
        drivers.append("Limited Lane Capacity")

    if len(drivers) == 0:
        drivers.append("Stable Traffic Conditions")

    return {
        "importance": importance,
        "summary": summary,
        "confidence": 92,
        "drivers": drivers
    }
@app.post("/copilot")
def copilot(data: dict):

    question = data["question"]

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