from pathlib import Path

import app as api
import pytest
from fastapi.testclient import TestClient

from app import app


DATABASE_PATH = Path(__file__).resolve().parents[1] / "data" / "pangyo.db"
pytestmark = pytest.mark.skipif(
    not DATABASE_PATH.is_file(),
    reason="backend/data/pangyo.db has not been built",
)

client = TestClient(app)
SCENARIO = {"LINK_ID": 1, "lane": 2, "day": 3, "minute": 540}


def test_meta_reports_link_count():
    response = client.get("/meta")

    assert response.status_code == 200
    assert response.json()["links"] == 66


def test_predict_returns_four_nonnegative_forecasts():
    response = client.post("/predict", json=SCENARIO)

    assert response.status_code == 200
    forecasts = response.json()["forecast"]
    assert len(forecasts) == 4
    assert [item["minutes"] for item in forecasts] == [5, 15, 30, 60]
    assert all(item["speed"] >= 0 for item in forecasts)
    assert all(item["queue_delay"] >= 0 for item in forecasts)


def test_predict_rejects_insufficient_history():
    response = client.post(
        "/predict",
        json={**SCENARIO, "day": 1, "minute": 30},
    )

    assert response.status_code == 422


@pytest.mark.parametrize(
    "changes",
    [
        {"LINK_ID": 99},
        {"lane": 0},
    ],
)
def test_predict_rejects_invalid_link_or_lane(changes):
    response = client.post("/predict", json={**SCENARIO, **changes})

    assert response.status_code == 422


def test_predict_overrides_mark_what_if_and_hide_actuals():
    response = client.post(
        "/predict",
        json={**SCENARIO, "overrides": {"vehicles": 123}},
    )

    assert response.status_code == 200
    result = response.json()
    assert result["scenario"]["what_if"] is True
    assert all(item["actual_speed"] is None for item in result["forecast"])


def test_forecast_returns_four_horizons():
    response = client.post("/forecast", json=SCENARIO)

    assert response.status_code == 200
    forecasts = response.json()["forecast"]
    assert len(forecasts) == 4
    assert [item["minutes"] for item in forecasts] == [5, 15, 30, 60]


def test_risk_analysis_returns_six_lanes_and_valid_level():
    response = client.post(
        "/risk-analysis",
        json={"LINK_ID": 1, "day": 3, "minute": 540},
    )

    assert response.status_code == 200
    result = response.json()
    assert len(result["lanes"]) == 6
    assert result["risk_level"] in {"LOW", "MEDIUM", "HIGH"}


def test_explain_importance_sums_to_prediction():
    response = client.post("/explain", json=SCENARIO)

    assert response.status_code == 200
    result = response.json()
    total = result["base_value"] + sum(
        item["importance"] for item in result["importance"]
    )
    assert total == pytest.approx(result["prediction"], abs=0.05)


def test_model_prediction_uses_feature_order():
    features, _, _, _ = api.window(
        SCENARIO["LINK_ID"],
        SCENARIO["lane"],
        api.to_step(SCENARIO["day"], SCENARIO["minute"]),
    )
    model = api.MODELS["speed_15min"]
    ordered_prediction = model.predict(features)[0]
    shuffled_features = features.sample(axis=1, frac=1, random_state=42)
    reindexed_prediction = model.predict(
        shuffled_features.reindex(columns=api.FEATS)
    )[0]

    assert reindexed_prediction == pytest.approx(ordered_prediction)


def test_stats_reports_link_count():
    response = client.get("/stats")

    assert response.status_code == 200
    assert response.json()["network"]["links"] == 66
