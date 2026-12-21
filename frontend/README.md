# Pangyo Flow Frontend

The React + TypeScript dashboard for Pangyo Flow, a traffic prediction platform.

## Run locally

```bash
cd frontend
npm install
npm run dev
```

The backend must be running, and its SQLite database must be built first. See
the [root README](../README.md) for backend and database setup.

Set `VITE_API_URL` to the backend API address. It defaults to
`http://127.0.0.1:8000`; see [.env.example](.env.example). Vite reads this
variable at build time.

## Pages

- Dashboard
- AI Prediction
- Forecasting
- Risk Analysis
- Explainable AI
- Simulation
- AI Copilot
