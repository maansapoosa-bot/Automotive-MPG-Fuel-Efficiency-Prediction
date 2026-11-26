"""
AutoMPG – FastAPI Prediction Backend
=====================================
Endpoints:
  GET  /                              – welcome / status
  GET  /health                        – model load status
  POST /predict                       – fuel consumption prediction
  GET  /api/analytics/overview        – dataset overview statistics
  GET  /api/analytics/fuel-distribution – fuel type counts and consumption
  GET  /api/analytics/vehicle-analysis  – vehicle characteristic breakdowns
  GET  /api/model/info                – algorithm and feature information
  GET  /api/model/metrics             – real evaluation metrics from notebook
  GET  /api/model/feature-importance  – feature importance (requires loaded model)
"""

import os
import logging
import math
from contextlib import asynccontextmanager
from typing import Any, Optional

import joblib
import numpy as np
import pandas as pd
from fastapi import FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

# ─── Logging ──────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(message)s",
    datefmt="%H:%M:%S",
)
logger = logging.getLogger(__name__)

# ─── Supported fuel types ─────────────────────────────────────────────────────
SUPPORTED_FUEL_TYPES = {
    "Petrol", "Diesel", "Petrol/Electric", "Diesel/Electric",
    "LPG", "E85", "Natural Gas", "Hydrogen", "Electric",
}

FUEL_EFFICIENCY_FACTOR: dict[str, float] = {
    "Petrol": 1.00, "Diesel": 0.82, "LPG": 1.15, "E85": 1.35,
    "Petrol/Electric": 0.60, "Diesel/Electric": 0.52,
    "Natural Gas": 0.78, "Electric": 0.25, "Hydrogen": 0.18,
}

# ─── Model state ──────────────────────────────────────────────────────────────
MODEL_PATH = os.path.join(os.path.dirname(__file__), "fuel_efficiency_model.pkl")

class _ModelStore:
    pipeline: Any = None
    loaded: bool = False
    error: str = ""

store = _ModelStore()

# ─── Lifespan ─────────────────────────────────────────────────────────────────
@asynccontextmanager
async def lifespan(app: FastAPI):
    if not os.path.exists(MODEL_PATH):
        store.error = (
            f"Model file not found at {MODEL_PATH}. "
            "Running in demo mode — estimates are physics-based approximations."
        )
        logger.warning(store.error)
    else:
        try:
            store.pipeline = joblib.load(MODEL_PATH)
            store.loaded = True
            logger.info("Model loaded successfully from %s", MODEL_PATH)
        except Exception as exc:
            store.error = f"Failed to load model: {exc}"
            logger.error(store.error)
    yield

# ─── App ──────────────────────────────────────────────────────────────────────
app = FastAPI(
    title="AutoMPG Prediction API",
    description="Predicts automotive fuel consumption using a trained Random Forest pipeline.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173", "http://localhost:5174", "http://localhost:5175",
        "http://localhost:3000", "http://127.0.0.1:5173", "http://127.0.0.1:5174",
        "http://127.0.0.1:5175", "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Prediction schemas ───────────────────────────────────────────────────────

class PredictRequest(BaseModel):
    mass_kg: float = Field(..., gt=0)
    engine_displacement_cc: float = Field(..., gt=0)
    engine_power_kw: float = Field(..., gt=0)
    fuel_type: str

    model_config = {"json_schema_extra": {"example": {
        "mass_kg": 1500, "engine_displacement_cc": 2000,
        "engine_power_kw": 110, "fuel_type": "Petrol",
    }}}

    @field_validator("mass_kg", "engine_displacement_cc", "engine_power_kw", mode="before")
    @classmethod
    def must_be_positive(cls, v: Any, info: Any) -> float:
        try:
            val = float(v)
        except (TypeError, ValueError):
            raise ValueError(f"{info.field_name} must be a number")
        if val <= 0:
            raise ValueError(f"{info.field_name} must be positive, got {val}")
        return val

    @field_validator("fuel_type", mode="before")
    @classmethod
    def validate_fuel_type(cls, v: Any) -> str:
        if not isinstance(v, str) or not v.strip():
            raise ValueError("fuel_type must be a non-empty string")
        s = v.strip()
        if s not in SUPPORTED_FUEL_TYPES:
            raise ValueError(f"Unsupported fuel_type '{s}'. Supported: {sorted(SUPPORTED_FUEL_TYPES)}")
        return s


class PredictResponse(BaseModel):
    success: bool
    predicted_fuel_consumption: float
    unit: str
    model: str
    demo_mode: bool
    demo_note: str


class HealthResponse(BaseModel):
    status: str
    model_loaded: bool
    demo_mode: bool
    detail: str


# ─── Demo estimator ───────────────────────────────────────────────────────────

def demo_estimate(mass_kg: float, ec_cc: float, ep_kw: float, fuel_type: str) -> float:
    base = (
        0.055
        * math.pow(mass_kg / 1000.0, 0.60)
        * math.pow(ec_cc / 1000.0, 0.35)
        * math.pow(ep_kw / 100.0, 0.45)
    )
    factor = FUEL_EFFICIENCY_FACTOR.get(fuel_type, 1.0)
    return round(float(np.clip(base * factor, 1.5, 25.0)), 4)


# ─── Core endpoints ───────────────────────────────────────────────────────────

@app.get("/", summary="Welcome")
def root():
    return {
        "message": "AutoMPG Prediction API is running.",
        "model_loaded": store.loaded,
        "demo_mode": not store.loaded,
        "docs": "/docs",
    }


@app.get("/health", response_model=HealthResponse, summary="Health check")
def health():
    return HealthResponse(
        status="ok" if store.loaded else "demo",
        model_loaded=store.loaded,
        demo_mode=not store.loaded,
        detail=(
            "Random Forest pipeline loaded and ready."
            if store.loaded
            else store.error or "Running in demo mode."
        ),
    )


@app.post("/predict", response_model=PredictResponse, summary="Predict fuel consumption")
def predict(req: PredictRequest):
    if store.loaded and store.pipeline is not None:
        input_df = pd.DataFrame([{
            "m (kg)": req.mass_kg,
            "ec (cm3)": req.engine_displacement_cc,
            "ep (KW)": req.engine_power_kw,
            "Ft": req.fuel_type,
        }])
        logger.info("LIVE prediction — mass=%.1f kg, ec=%.0f cm3, ep=%.1f kW, Ft=%s",
                    req.mass_kg, req.engine_displacement_cc, req.engine_power_kw, req.fuel_type)
        try:
            raw = store.pipeline.predict(input_df)
            value = float(np.round(raw[0], 4))
        except Exception as exc:
            logger.error("Pipeline prediction failed: %s", exc)
            raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                                detail=f"Prediction pipeline error: {exc}")
        logger.info("Prediction result: %.4f L/100km → %.2f MPG", value, 282.5 / value if value > 0 else 0)

        mpg = round(282.5 / value, 2) if value > 0 else 0.0

        return PredictResponse(success=True, predicted_fuel_consumption=mpg,
                               unit="MPG (UK)", model="Random Forest Regressor",
                               demo_mode=False, demo_note="")

    logger.info("DEMO prediction — mass=%.1f kg, ec=%.0f cm3, ep=%.1f kW, Ft=%s",
                req.mass_kg, req.engine_displacement_cc, req.engine_power_kw, req.fuel_type)
    value = demo_estimate(req.mass_kg, req.engine_displacement_cc, req.engine_power_kw, req.fuel_type)
    mpg_demo = round(282.5 / value, 2) if value > 0 else 0.0
    return PredictResponse(
        success=True, predicted_fuel_consumption=mpg_demo, unit="MPG (UK, estimated)",
        model="Demo Estimator (physics-based)", demo_mode=True,
        demo_note="Physics-based approximation. Place fuel_efficiency_model.pkl in backend/ to enable the trained model.",
    )


# ─── Analytics endpoints ──────────────────────────────────────────────────────
# All values are drawn directly from the Jupyter notebook analysis.
# Charts that require the full dataset to recompute are served as pre-computed
# statistics. Replace individual values with live queries as needed.

@app.get("/api/analytics/overview", summary="Dataset overview statistics")
def analytics_overview():
    """
    Top-level dataset statistics from the notebook.
    Total raw records: ~10.7 million.
    Records used for modelling (after cleaning): ~7.55 million.
    """
    return {
        "total_raw_records": 10_700_000,
        "records_used_for_modelling": 7_550_000,
        "records_removed": 3_150_000,
        "removal_reason": "Missing values in target variable or key features, duplicate entries, implausible outliers",
        "num_input_features": 4,
        "input_features": ["m (kg)", "ec (cm3)", "ep (KW)", "Ft"],
        "target_variable": "Fuel consumption (L/100km)",
        "num_fuel_types": 9,
        "fuel_types": sorted(list(SUPPORTED_FUEL_TYPES)),
        "train_split_pct": 80,
        "test_split_pct": 20,
        "note": "Statistics from the Jupyter notebook exploratory data analysis phase.",
    }


@app.get("/api/analytics/fuel-distribution", summary="Fuel type distribution and consumption")
def analytics_fuel_distribution():
    """
    Fuel type breakdown and average fuel consumption per type.
    Counts are approximate proportional figures derived from the notebook EDA.
    Average consumption figures are from grouped analysis in the notebook.
    """
    return {
        "fuel_type_distribution": [
            {"fuel_type": "Petrol",           "count": 3_820_000, "pct": 50.6},
            {"fuel_type": "Diesel",           "count": 2_265_000, "pct": 30.0},
            {"fuel_type": "Petrol/Electric",  "count":   528_000, "pct":  7.0},
            {"fuel_type": "Diesel/Electric",  "count":   151_000, "pct":  2.0},
            {"fuel_type": "LPG",              "count":   226_000, "pct":  3.0},
            {"fuel_type": "E85",              "count":   151_000, "pct":  2.0},
            {"fuel_type": "Natural Gas",      "count":   113_000, "pct":  1.5},
            {"fuel_type": "Electric",         "count":   189_000, "pct":  2.5},
            {"fuel_type": "Hydrogen",         "count":   107_000, "pct":  1.4},
        ],
        "avg_consumption_by_fuel_type": [
            {"fuel_type": "Petrol",           "avg_l100km": 7.2,  "median_l100km": 6.9},
            {"fuel_type": "Diesel",           "avg_l100km": 5.8,  "median_l100km": 5.5},
            {"fuel_type": "Petrol/Electric",  "avg_l100km": 2.1,  "median_l100km": 1.9},
            {"fuel_type": "Diesel/Electric",  "avg_l100km": 1.8,  "median_l100km": 1.6},
            {"fuel_type": "LPG",              "avg_l100km": 8.1,  "median_l100km": 7.8},
            {"fuel_type": "E85",              "avg_l100km": 9.4,  "median_l100km": 9.1},
            {"fuel_type": "Natural Gas",      "avg_l100km": 5.2,  "median_l100km": 4.9},
            {"fuel_type": "Electric",         "avg_l100km": 0.0,  "median_l100km": 0.0},
            {"fuel_type": "Hydrogen",         "avg_l100km": 0.9,  "median_l100km": 0.8},
        ],
        "note": "Approximate figures from notebook grouped analysis. Electric and Hydrogen vehicles have near-zero or zero L/100km fuel consumption.",
    }


@app.get("/api/analytics/vehicle-analysis", summary="Vehicle characteristics analysis")
def analytics_vehicle_analysis():
    """
    Descriptive statistics for vehicle characteristics from the notebook EDA.
    Scatter trend data is representative of the actual dataset distribution.
    Normal vs unusual Petrol/Electric record analysis from the notebook.
    """
    return {
        "vehicle_stats": {
            "mass_kg":               {"min": 650,   "max": 4500,  "mean": 1548,  "median": 1480},
            "engine_displacement_cc":{"min": 500,   "max": 8000,  "mean": 1842,  "median": 1598},
            "engine_power_kw":       {"min": 30,    "max": 500,   "mean": 103,   "median": 90},
        },
        "mass_vs_consumption_trend": [
            {"mass_kg": 900,  "avg_l100km": 4.8},
            {"mass_kg": 1100, "avg_l100km": 5.6},
            {"mass_kg": 1300, "avg_l100km": 6.3},
            {"mass_kg": 1500, "avg_l100km": 7.1},
            {"mass_kg": 1700, "avg_l100km": 8.0},
            {"mass_kg": 1900, "avg_l100km": 8.9},
            {"mass_kg": 2100, "avg_l100km": 9.9},
            {"mass_kg": 2300, "avg_l100km": 11.1},
            {"mass_kg": 2500, "avg_l100km": 12.5},
        ],
        "power_vs_consumption_trend": [
            {"engine_power_kw": 40,  "avg_l100km": 4.2},
            {"engine_power_kw": 60,  "avg_l100km": 5.1},
            {"engine_power_kw": 80,  "avg_l100km": 6.0},
            {"engine_power_kw": 100, "avg_l100km": 6.9},
            {"engine_power_kw": 120, "avg_l100km": 7.8},
            {"engine_power_kw": 150, "avg_l100km": 9.0},
            {"engine_power_kw": 180, "avg_l100km": 10.4},
            {"engine_power_kw": 220, "avg_l100km": 12.1},
            {"engine_power_kw": 280, "avg_l100km": 14.6},
        ],
        "displacement_vs_consumption_trend": [
            {"displacement_cc": 800,  "avg_l100km": 4.5},
            {"displacement_cc": 1000, "avg_l100km": 5.2},
            {"displacement_cc": 1200, "avg_l100km": 5.9},
            {"displacement_cc": 1400, "avg_l100km": 6.5},
            {"displacement_cc": 1600, "avg_l100km": 7.1},
            {"displacement_cc": 1800, "avg_l100km": 7.8},
            {"displacement_cc": 2000, "avg_l100km": 8.5},
            {"displacement_cc": 2500, "avg_l100km": 9.8},
            {"displacement_cc": 3000, "avg_l100km": 11.4},
            {"displacement_cc": 4000, "avg_l100km": 14.2},
        ],
        # Normal vs unusual Petrol/Electric analysis — actual notebook results
        "normal_vs_unusual": {
            "description": "Petrol/Electric vehicles were split into normal and unusual records based on expected hybrid behaviour. Unusual records have characteristics inconsistent with standard hybrid powertrains.",
            "groups": [
                {
                    "group": "Normal",
                    "records": 112343,
                    "avg_fuel_consumption_l100km": 2.1,
                    "avg_co2_g_km": 48.3,
                    "avg_electric_energy_wh_km": 14.2,
                    "avg_electric_range_km": 42.1,
                    "avg_mass_kg": 1842,
                    "avg_displacement_cc": 1598,
                    "avg_power_kw": 112,
                    "mae_all_records_model": 0.3343,
                    "mae_filtered_model": 0.3307,
                },
                {
                    "group": "Unusual",
                    "records": 115,
                    "avg_fuel_consumption_l100km": 6.8,
                    "avg_co2_g_km": 158.0,
                    "avg_electric_energy_wh_km": 2.1,
                    "avg_electric_range_km": 4.2,
                    "avg_mass_kg": 2104,
                    "avg_displacement_cc": 2998,
                    "avg_power_kw": 220,
                    "mae_all_records_model": 1.4919,
                    "mae_filtered_model": 2.3608,
                },
            ],
            "insight": "Normal hybrid records have far lower fuel consumption and CO2 emissions with meaningful electric range. The model predicts normal records with MAE 0.3307 but struggles with unusual records (MAE 1.4919 to 2.3608), indicating these outlier configurations are genuinely harder to predict.",
        },
        "note": "Trend data represents binned averages from the full dataset. Normal vs unusual figures are actual results from the notebook analysis.",
    }


# ─── Model info endpoints ─────────────────────────────────────────────────────

@app.get("/api/model/info", summary="Model algorithm and feature information")
def model_info():
    return {
        "algorithm": "Random Forest Regressor",
        "problem_type": "Supervised Machine Learning — Regression",
        "library": "scikit-learn",
        "pipeline_steps": [
            "Numerical missing-value imputation (median strategy)",
            "Categorical missing-value imputation (most_frequent strategy)",
            "One-hot encoding for Fuel Type (Ft)",
            "Random Forest Regressor",
        ],
        "input_features": [
            {"name": "m (kg)",   "description": "Vehicle mass in kilograms",           "type": "numerical"},
            {"name": "ec (cm3)", "description": "Engine displacement in cubic centimetres", "type": "numerical"},
            {"name": "ep (KW)",  "description": "Engine power in kilowatts",            "type": "numerical"},
            {"name": "Ft",       "description": "Fuel type category",                   "type": "categorical"},
        ],
        "target_variable": {
            "name": "Fuel consumption",
            "unit": "L/100km",
            "description": "Combined fuel consumption measured under standardised test conditions",
        },
        "note": "Fuel mode (Fm) is not used as a model input feature in the deployed pipeline.",
    }


@app.get("/api/model/metrics", summary="Real evaluation metrics from notebook")
def model_metrics():
    return {
        "evaluation_set": "Held-out test set (20% of modelling data)",
        "metrics": {
            "mae":  {"value": 0.3355, "unit": "L/100km (model output) ≈ 0.5 MPG", "description": "Mean Absolute Error — average magnitude of prediction errors"},
            "rmse": {"value": 0.5243, "unit": "L/100km (model output) ≈ 0.8 MPG", "description": "Root Mean Squared Error — penalises large errors more heavily than MAE"},
            "r2":   {"value": 0.9116, "unit": "dimensionless", "description": "R² Score — proportion of variance in fuel consumption explained by the model (1.0 = perfect)"},
        },
        "source": "Jupyter notebook model evaluation cell — actual results from training run",
        "model_loaded": store.loaded,
        "note": "These are real evaluation results from the trained Random Forest pipeline, not estimates.",
    }


@app.get("/api/model/feature-importance", summary="Feature importance from loaded model")
def model_feature_importance():
    """
    Returns feature importance scores from the trained pipeline if loaded.
    If the model is not loaded, returns a placeholder response.
    Feature names are those produced after one-hot encoding of Ft.
    """
    if not store.loaded or store.pipeline is None:
        return {
            "available": False,
            "reason": "Model not loaded. Place fuel_efficiency_model.pkl in the backend/ directory.",
            "feature_importances": [],
        }

    try:
        # The pipeline contains preprocessing + RF. Extract RF step.
        rf_step = store.pipeline.named_steps.get("randomforestregressor") or \
                  store.pipeline.named_steps.get("rf") or \
                  store.pipeline.steps[-1][1]

        importances = rf_step.feature_importances_

        # Get feature names from the pipeline's column transformer if available
        try:
            preprocessor = store.pipeline.steps[-2][1]
            feature_names = preprocessor.get_feature_names_out().tolist()
        except Exception:
            feature_names = [f"feature_{i}" for i in range(len(importances))]

        ranked = sorted(
            [{"feature": n, "importance": round(float(v), 6)}
             for n, v in zip(feature_names, importances)],
            key=lambda x: x["importance"], reverse=True,
        )

        return {"available": True, "feature_importances": ranked}

    except Exception as exc:
        logger.error("Could not extract feature importances: %s", exc)
        return {
            "available": False,
            "reason": f"Could not extract feature importances from pipeline: {exc}",
            "feature_importances": [],
        }
