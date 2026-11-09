# Pangyo Flow

Predictive traffic intelligence for Pangyo Techno Valley

![Dashboard preview](docs/assets/dashboard-preview.png)

## Problem statement

Traffic congestion in dense tech corridors such as Pangyo Techno Valley creates recurring bottlenecks, unreliable travel times, and higher safety risk during peak hours. This project tackles the hackathon challenge of identifying congestion hotspots, forecasting near-term traffic behavior, and surfacing optimization-focused recommendations for better road operations.

We present a full-stack traffic intelligence system that combines feature engineering, LightGBM-based forecasting models, and an interactive dashboard to support proactive traffic monitoring and decision-making.

## Key features

- Multi-horizon traffic forecasting for 5, 15, 30, and 60 minute windows
- Accident Risk Score (ARS) for early warning of high-risk conditions
- Interactive What-If simulation for changing traffic scenarios
- Lane-level efficiency and road health scoring
- Natural-language AI traffic assistant for rapid interpretation of results

## Architecture overview

Data flows through the following pipeline:

```text
Traffic data → preprocessing & feature engineering → LightGBM models → FastAPI backend → interactive dashboard
```

The backend serves prediction endpoints for speed, queue delay, accident risk, and congestion status, while the frontend visualizes these outputs for analysts and planners.

## Tech stack

- ML & forecasting: LightGBM, pandas, numpy, scikit-learn-style preprocessing
- Backend: FastAPI, Uvicorn, joblib
- Frontend: React, TypeScript, Vite, React Router, Recharts, Tailwind CSS
- Deployment/demo: local development server, REST API

## Dataset

Dataset: IEEE DataPort traffic dataset for Pangyo Techno Valley

The dataset consists of traffic observations over 14 days across 65 lane-level segments with 5-minute granularity, making it suitable for short-horizon forecasting and operational analysis.

Suggested citation:

> Author(s). Title of dataset. IEEE DataPort. DOI/URL. Accessed: YYYY-MM-DD.

Replace the citation above with the official IEEE DataPort citation once confirmed.

## Results & model performance

The project uses multiple LightGBM models to predict traffic-related outcomes. The current prototype focuses on delivering end-to-end prediction and decision support through the dashboard, with evaluation metrics to be updated as the training pipeline is finalized.

| Component | Objective | Status |
| --- | --- | --- |
| Speed prediction | Forecast lane-level traffic speed | Implemented |
| Delay prediction | Estimate queue delay impact | Implemented |
| Risk prediction | Flag accident-prone conditions | Implemented |
| Congestion analysis | Classify congestion severity | Implemented |

## Setup & run

### Backend

```bash
cd backend
python -m venv .venv
./.venv/Scripts/activate
pip install fastapi uvicorn pandas numpy joblib lightgbm
python -m uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend will run on http://localhost:5173 and expects the backend to be available on http://localhost:8000.

For full walkthrough details, see the project documentation or the FastAPI docs at http://localhost:8000/docs after starting the backend.

## Team

Team CODEFURY

- [Add team member name] — Project lead & product direction
- [Add team member name] — Backend and API development
- [Add team member name] — Frontend and UI experience
- [Add team member name] — Machine learning and evaluation

## Limitations & future work

The current version is a strong prototype for traffic forecasting and decision support, but it can be extended with larger datasets, richer feature engineering, more robust validation, and integration with live traffic feeds or city operations systems.

## License & acknowledgments

This project uses the IEEE DataPort traffic dataset and open-source libraries including FastAPI, React, Vite, LightGBM, and Recharts. Please ensure dataset attribution and licensing requirements are followed according to the source repository.
