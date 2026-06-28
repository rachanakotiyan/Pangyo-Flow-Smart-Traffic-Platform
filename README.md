# Team CODEFURY - Dataport Project

This repository contains a full-stack traffic intelligence application that combines machine learning predictions with an interactive web dashboard. It is built to help users understand traffic behavior, estimate congestion and accident risk, inspect model reasoning, and simulate different traffic scenarios in a practical decision-support workflow.

## What this project does

The application brings together a predictive backend and a polished frontend experience to support transportation and traffic analysis. Users can:

- view a central traffic dashboard
- predict future traffic conditions such as speed and delay
- assess accident risk and congestion levels
- explore explainability details behind the model outputs
- test scenarios through a simulation experience
- interact with an AI-assisted copilot for insights

## Project architecture

The project is split into two main parts:

- Backend: a Python service built with FastAPI that loads trained machine learning models and serves prediction endpoints.
- Frontend: a React + TypeScript application that provides the user interface for dashboards, forecasting views, and simulation tools.

## Main features

- Traffic prediction dashboard
- Speed, delay, congestion, and risk forecasting
- Explainability views for model outputs
- Scenario-based simulation and what-if analysis
- AI-assisted copilot experience for insights
- REST-style API for model inference

## Technology stack

### Backend
- Python
- FastAPI
- pandas
- numpy
- joblib
- lightgbm

### Frontend
- React
- TypeScript
- Vite
- React Router
- Tailwind CSS
- Recharts
- Framer Motion

## Repository structure

```text
backend/
  app.py
  models/

frontend/
  src/
    components/
    pages/
    services/
```

## Prerequisites

Before running the project locally, make sure you have:

- Python 3.10+ installed
- Node.js 18+ and npm installed
- Access to the trained model files in the backend/models folder

## Getting started

### 1. Backend setup

```bash
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install fastapi uvicorn pandas numpy joblib lightgbm
uvicorn app:app --reload --host 0.0.0.0 --port 8000
```

The backend will be available at:
- http://localhost:8000/

### 2. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

The frontend will be available at:
- http://localhost:5173/

## API overview

The backend exposes a simple prediction endpoint:

- GET / returns a health message
- POST /predict accepts traffic-related input and returns:
  - predicted speed
  - queue delay
  - accident risk
  - congestion status
  - confidence score

## How the app works

1. The frontend collects traffic-related inputs from the user.
2. The backend prepares the input into a feature format expected by the trained models.
3. Multiple models are executed to estimate speed, delay, risk, and congestion.
4. The results are returned to the UI and displayed through the dashboard and analysis pages.

## Notes

- The backend expects trained model files to be available in the backend/models directory.
- If the model artifacts are missing, prediction requests will not work until they are added.
- The project is intended as a practical prototype for traffic analysis and intelligent transportation support.

## Purpose

This project demonstrates how machine learning, API services, and interactive web interfaces can be combined to create a useful tool for traffic forecasting and operational decision-making.
