from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

import pandas as pd
import numpy as np
import joblib
import lightgbm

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