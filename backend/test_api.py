"""
AutoMPG API – Test Suite
========================
Run with:  pytest test_api.py -v

Tests are split into two groups:

  1. Infrastructure tests (/, /health) — always run, no model required.
  2. Prediction tests (/predict)       — run when fuel_efficiency_model.pkl
                                         is present and loads successfully.
     If the model file is absent the prediction tests are skipped with a
     clear message rather than failing.

Dependencies: pytest, httpx (both in requirements.txt)
"""

import os
import pytest
from fastapi.testclient import TestClient

# ── Import app after setting the working directory so the model path resolves ──
os.chdir(os.path.dirname(__file__))
from main import app, store  # noqa: E402  (import after chdir)

client = TestClient(app, raise_server_exceptions=False)

MODEL_AVAILABLE = store.loaded

# ─────────────────────────────────────────────────────────────────────────────
# Helpers
# ─────────────────────────────────────────────────────────────────────────────

def valid_petrol_payload() -> dict:
    return {
        "mass_kg": 1450,
        "engine_displacement_cc": 1998,
        "engine_power_kw": 110,
        "fuel_type": "Petrol",
    }

def valid_diesel_payload() -> dict:
    return {
        "mass_kg": 1750,
        "engine_displacement_cc": 2200,
        "engine_power_kw": 130,
        "fuel_type": "Diesel",
    }

# ─────────────────────────────────────────────────────────────────────────────
# 1. Infrastructure
# ─────────────────────────────────────────────────────────────────────────────

class TestRoot:
    def test_returns_200(self):
        res = client.get("/")
        assert res.status_code == 200

    def test_contains_message(self):
        res = client.get("/")
        body = res.json()
        assert "message" in body
        assert "running" in body["message"].lower()

    def test_contains_endpoint_hints(self):
        res = client.get("/")
        body = res.json()
        assert "docs" in body
        assert "predict" in body


class TestHealth:
    def test_returns_200(self):
        res = client.get("/health")
        assert res.status_code == 200

    def test_has_required_fields(self):
        res = client.get("/health")
        body = res.json()
        assert "status" in body
        assert "model_loaded" in body
        assert "detail" in body

    def test_model_loaded_is_bool(self):
        res = client.get("/health")
        assert isinstance(res.json()["model_loaded"], bool)

    @pytest.mark.skipif(not MODEL_AVAILABLE, reason="Model not loaded")
    def test_status_ok_when_model_present(self):
        res = client.get("/health")
        body = res.json()
        assert body["status"] == "ok"
        assert body["model_loaded"] is True


# ─────────────────────────────────────────────────────────────────────────────
# 2. Prediction — only run when model is available
# ─────────────────────────────────────────────────────────────────────────────

@pytest.mark.skipif(not MODEL_AVAILABLE, reason="fuel_efficiency_model.pkl not found — skipping prediction tests")
class TestPredictValid:
    def test_valid_petrol_returns_200(self):
        res = client.post("/predict", json=valid_petrol_payload())
        assert res.status_code == 200

    def test_valid_petrol_success_true(self):
        res = client.post("/predict", json=valid_petrol_payload())
        assert res.json()["success"] is True

    def test_valid_petrol_returns_numeric_prediction(self):
        res = client.post("/predict", json=valid_petrol_payload())
        value = res.json()["predicted_fuel_consumption"]
        assert isinstance(value, (int, float))
        assert value > 0, "Predicted consumption should be a positive number"

    def test_valid_petrol_model_field(self):
        res = client.post("/predict", json=valid_petrol_payload())
        assert "Random Forest" in res.json()["model"]

    def test_valid_diesel_returns_200(self):
        res = client.post("/predict", json=valid_diesel_payload())
        assert res.status_code == 200

    def test_valid_diesel_returns_numeric_prediction(self):
        res = client.post("/predict", json=valid_diesel_payload())
        value = res.json()["predicted_fuel_consumption"]
        assert isinstance(value, (int, float))
        assert value > 0

    def test_response_has_unit_field(self):
        res = client.post("/predict", json=valid_petrol_payload())
        assert "unit" in res.json()

    def test_all_fuel_types_accepted(self):
        """Every supported fuel type must pass validation and reach the pipeline."""
        supported = [
            "Petrol", "Diesel", "Petrol/Electric", "Diesel/Electric",
            "LPG", "E85", "Natural Gas", "Hydrogen", "Electric",
        ]
        base = valid_petrol_payload()
        for ft in supported:
            payload = {**base, "fuel_type": ft}
            res = client.post("/predict", json=payload)
            assert res.status_code == 200, f"Expected 200 for fuel_type='{ft}', got {res.status_code}: {res.text}"


@pytest.mark.skipif(not MODEL_AVAILABLE, reason="fuel_efficiency_model.pkl not found — skipping prediction tests")
class TestPredictValidation:
    def test_missing_mass_returns_422(self):
        payload = valid_petrol_payload()
        del payload["mass_kg"]
        res = client.post("/predict", json=payload)
        assert res.status_code == 422

    def test_missing_engine_displacement_returns_422(self):
        payload = valid_petrol_payload()
        del payload["engine_displacement_cc"]
        res = client.post("/predict", json=payload)
        assert res.status_code == 422

    def test_missing_engine_power_returns_422(self):
        payload = valid_petrol_payload()
        del payload["engine_power_kw"]
        res = client.post("/predict", json=payload)
        assert res.status_code == 422

    def test_missing_fuel_type_returns_422(self):
        payload = valid_petrol_payload()
        del payload["fuel_type"]
        res = client.post("/predict", json=payload)
        assert res.status_code == 422

    def test_empty_body_returns_422(self):
        res = client.post("/predict", json={})
        assert res.status_code == 422

    def test_negative_mass_returns_422(self):
        payload = {**valid_petrol_payload(), "mass_kg": -500}
        res = client.post("/predict", json=payload)
        assert res.status_code == 422

    def test_zero_mass_returns_422(self):
        payload = {**valid_petrol_payload(), "mass_kg": 0}
        res = client.post("/predict", json=payload)
        assert res.status_code == 422

    def test_negative_displacement_returns_422(self):
        payload = {**valid_petrol_payload(), "engine_displacement_cc": -1000}
        res = client.post("/predict", json=payload)
        assert res.status_code == 422

    def test_negative_power_returns_422(self):
        payload = {**valid_petrol_payload(), "engine_power_kw": -50}
        res = client.post("/predict", json=payload)
        assert res.status_code == 422

    def test_unsupported_fuel_type_returns_422(self):
        payload = {**valid_petrol_payload(), "fuel_type": "Gasoline"}
        res = client.post("/predict", json=payload)
        assert res.status_code == 422

    def test_unsupported_fuel_type_error_message(self):
        payload = {**valid_petrol_payload(), "fuel_type": "Rocket Fuel"}
        res = client.post("/predict", json=payload)
        assert res.status_code == 422
        # The error detail should mention the bad value
        body = res.text
        assert "Rocket Fuel" in body or "Unsupported" in body or "supported" in body.lower()

    def test_empty_fuel_type_returns_422(self):
        payload = {**valid_petrol_payload(), "fuel_type": ""}
        res = client.post("/predict", json=payload)
        assert res.status_code == 422

    def test_string_instead_of_number_returns_422(self):
        payload = {**valid_petrol_payload(), "mass_kg": "heavy"}
        res = client.post("/predict", json=payload)
        assert res.status_code == 422


# ─────────────────────────────────────────────────────────────────────────────
# 3. No-model behaviour (only runs when model is NOT available)
# ─────────────────────────────────────────────────────────────────────────────

@pytest.mark.skipif(MODEL_AVAILABLE, reason="Model is loaded — skipping no-model degraded tests")
class TestPredictWithoutModel:
    def test_predict_returns_503_when_model_missing(self):
        res = client.post("/predict", json=valid_petrol_payload())
        assert res.status_code == 503

    def test_health_shows_degraded_when_model_missing(self):
        res = client.get("/health")
        body = res.json()
        assert body["model_loaded"] is False
        assert body["status"] == "degraded"
