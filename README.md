# Pangyo Flow

Pangyo Flow is a lane-level traffic forecasting and analytics platform for the
Pangyo Techno Valley dataset. It analyses historical road readings and provides
speed, queue-delay and congestion forecasts at 5, 15, 30 and 60 minutes, plus a
15-minute proxy risk index and grouped SHAP-style explanations.

**Live application:** https://pangyo-flow-smart-traffic-platform.vercel.app

**Live API:** https://pangyo-flow-smart-traffic-platform.onrender.com

**API documentation:** https://pangyo-flow-smart-traffic-platform.onrender.com/docs

## Platform

| Route | Module |
|---|---|
| `/` | Project landing page |
| `/workspace` | Network overview and model summary |
| `/workspace/prediction` | Network monitor and lane-level forecasts |
| `/workspace/forecasts` | Predicted-versus-actual forecasting charts |
| `/workspace/risk-analysis` | Lane-level proxy risk analysis |
| `/workspace/explainability` | Model feature contribution analysis |
| `/workspace/simulation` | One-reading what-if scenario simulator |
| `/workspace/copilot` | Gemini-powered, dataset-grounded traffic assistant |

The frontend is deployed on Vercel and connects to the FastAPI backend deployed
on Render. Legacy module routes such as `/prediction` redirect to their
`/workspace/*` equivalents.

## Technology

- React 19, TypeScript and Vite
- Recharts and Lucide icons
- FastAPI and Pydantic
- LightGBM, scikit-learn, pandas and NumPy
- SQLite for historical readings and dashboard summaries
- SHAP contributions generated through LightGBM prediction contributions
- Gemini API for the optional traffic assistant

## Dataset

The demonstration uses 66 road segments, six lanes, 14 historical days and
five-minute readings. The data is a simulation-style Pangyo Techno Valley
historical dataset, not a live feed.

The project also exposes 14-day and 5-minute metadata through the API. Risk and
congestion are proxy labels derived from speed and traffic-signal features:

- Congestion is defined as speed below 60% of the lane's normal speed.
- Risk is a 0–10 blend of speed dispersion, occupancy, queue delay and speed drop.
- The dataset contains no accident or incident records.

These labels and model scores demonstrate the forecasting pipeline. They are not
validated real-world traffic performance or measured incident probabilities.

## 15-minute model performance

The models are evaluated with a day-based split: training days 1–9, validation
days 10–11 and test days 12–14. Lower MAE is better; higher F1 is better.

| Measure | LightGBM | Last-value baseline | Typical-value baseline |
|---|---:|---:|---:|
| Speed MAE | 6.86 km/h | 8.96 km/h | 7.44 km/h |
| Queue-delay MAE | 39.82 seconds | 49.64 seconds | 36.68 seconds |
| Congestion F1 | 0.51 | 0.36 | — |
| Congestion AUC | 0.976 | — | — |

The 15-minute congestion model has 0.976 AUC, but the queue-delay model does not
beat the time-of-day typical baseline. The observed dataset can contain repeated
patterns and simulation-like characteristics, so the test score may not transfer
to real traffic conditions.

## Run locally

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
python -m pip install -r requirements.txt
cp .env.example .env
```

Place the dataset CSV in `backend/data/`, then build the SQLite database:

```bash
python ml/load_data.py data/Pangyo_14days_lanes_w_arith_adj.csv
uvicorn app:app --reload
```

The API uses `backend/data/pangyo.db` by default. Set `PANGYO_DB` to override
it. Set `GEMINI_API_KEY` to enable the traffic assistant and `CORS_ORIGINS` to
allow additional frontend origins.

The trained model files are already included in `backend/models/`; optional
retraining uses:

```bash
python ml/train.py data/Pangyo_14days_lanes_w_arith_adj.csv
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Copy `frontend/.env.example` to `frontend/.env` and set `VITE_API_URL` when
needed. It defaults to `http://127.0.0.1:8000`. Vite reads this variable at
build time, so deployment platforms must configure it before building.

The backend and SQLite database must be available before API-backed pages can
show network data.

## Deployment

- The React frontend is served by Vercel from the `frontend` project directory.
- `frontend/vercel.json` rewrites application routes to `index.html` for React
  Router deep links.
- The deployed frontend uses
  `https://pangyo-flow-smart-traffic-platform.onrender.com` as `VITE_API_URL`.
- The FastAPI backend is deployed on Render and is configured for Python
  3.11.10.

Environment variables used by the backend:

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Optional Gemini assistant integration |
| `CORS_ORIGINS` | Comma-separated allowed frontend origins |
| `PANGYO_DB` | Optional SQLite database path |

## Tests

Backend tests use pytest. API tests automatically skip if
`backend/data/pangyo.db` has not been built:

```bash
cd backend
python -m pip install -r requirements-dev.txt
python -m pytest tests -q
```

Frontend checks:

```bash
cd frontend
npm run lint
npm run build
```

## Known limitations

- The simulator changes only the selected reading; lane history and the rest of
  the network remain unchanged.
- Risk and congestion are proxy indicators, not incident records.
- The queue-delay model does not outperform the typical time-of-day baseline.
- No live location, real-time feed or accident dataset is used.
