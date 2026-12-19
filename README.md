# Pangyo Flow

A traffic prediction platform. It forecasts lane-level **speed**, **queue delay**
and **congestion** 5, 15, 30 and 60 minutes ahead, plus a 15-minute **risk
index**, and explains each prediction. Demonstrated on the Pangyo Techno Valley
dataset (IEEE DataPort, 66 road segments, 6 lanes, 14 days, 5-minute readings).

**Stack:** React, TypeScript, Recharts, FastAPI, LightGBM, SQLite, SHAP values.

## What it does

| Page | What it shows |
|---|---|
| Dashboard | Network averages, hourly profile, most congested links, model scores |
| AI Prediction | Current conditions and a 4-horizon forecast next to what actually happened |
| Forecasting | Predicted vs actual speed and queue delay charts |
| Risk Analysis | Per-lane risk index, detected hazards, recommendation |
| Explainable AI | SHAP contribution of each input group to one prediction |
| Simulation | Change the current reading and compare the forecast |
| AI Copilot | Gemini assistant grounded in the dataset statistics |

## Model results

Split **by day** (never random): train days 1-9, validation 10-11, test 12-14.
Shipped models are refit on all 14 days. Errors are MAE on the test days
(lower is better). Baselines: **last value** (nothing changes) and **typical**
(average for that link, lane and time of day).

| Ahead | Speed MAE (km/h) | typical | last value | Delay MAE (s) | typical | Congestion F1 | last value |
|---|---|---|---|---|---|---|---|
| 5 min | 6.93 | 7.45 | 9.60 | 40.1 | 36.7 | 0.50 | 0.33 |
| 15 min | 6.86 | 7.44 | 8.96 | 39.8 | 36.7 | 0.51 | 0.36 |
| 30 min | 6.93 | 7.44 | 9.03 | 40.1 | 36.7 | 0.51 | 0.35 |
| 60 min | 7.03 | 7.44 | 9.18 | 40.2 | 36.7 | 0.51 | 0.35 |

Reading these honestly:

- Speed beats both baselines, but only by about 8% over the typical value.
  The data is mostly a repeating daily pattern plus noise, so error barely
  grows with horizon.
- **Queue delay does not beat the typical value for the time of day.**
- On 13 links held out of training, 15-minute speed MAE is
  7.9 vs 9.9 for the last-value baseline,
  so the model carries over to unseen roads with some loss.
- **Congestion and the risk index are proxy labels** defined in
  `backend/ml/features.py` (speed below 60% of the lane's normal speed; a 0-10
  blend of speed dispersion, occupancy, queue delay and speed drop). The data
  has no accident or incident records, so these are not measured outcomes.
- The dataset looks like traffic-simulation output (speeds above 150 km/h,
  identical weekdays and weekends, flat speed at peak hours). Treat results as
  a demonstration of the pipeline, not as real-world performance.

## Setup

```bash
# 1. Backend
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt

# 2. Put the dataset in backend/data/ (not committed, 76 MB), then:
python ml/load_data.py data/Pangyo_14days_lanes_w_arith_adj.csv

# 3. (optional) retrain; the trained models are already in backend/models/
python ml/train.py data/Pangyo_14days_lanes_w_arith_adj.csv   # ~12 min on 2 CPUs

# 4. Run the API
cp .env.example .env      # add GEMINI_API_KEY for the Copilot
uvicorn app:app --reload

# 5. Frontend (new terminal)
cd frontend
npm install
npm run dev
```

The frontend reads the API address from `VITE_API_URL`
(default `http://127.0.0.1:8000`).

## How it works

- `backend/ml/features.py` builds the lag and time features. **Training and the
  API both import it**, so the two can never compute lags differently.
- `backend/ml/train.py` trains 13 LightGBM models and writes `models/metrics.json`.
- `backend/ml/load_data.py` loads the readings into SQLite and precomputes the
  dashboard statistics.
- For a request, the API reads that lane's last 13 readings from SQLite, builds
  the features, and runs the models.

## Known limitations

- Simulation only changes the *current* reading; the lane's recent history stays
  real, so the forecast moves only a little.
- The risk index and congestion are proxies, as described above.
- Weekday and weekend traffic are identical in this dataset, so the day of week
  is not used as a feature.
- Units: speed in km/h, queue delay in seconds.

## Team

_Add team members here._
