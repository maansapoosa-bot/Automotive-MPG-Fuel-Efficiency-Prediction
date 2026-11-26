import type { VehicleInput, PredictRequest, PredictApiResponse, PredictionResult } from '../types';

// ─── Configuration ─────────────────────────────────────────────────────────────
// Set VITE_API_URL in a .env file to point at your FastAPI server.
// Example: VITE_API_URL=http://localhost:8000
const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

// The service operates in demo mode when the backend is unreachable or not yet running.
// It never fabricates a numeric prediction — it surfaces a clear error instead.

// ─── API health check ──────────────────────────────────────────────────────────
export async function checkApiHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE_URL}/health`, { signal: AbortSignal.timeout(3000) });
    return res.ok;
  } catch {
    return false;
  }
}

// ─── Map frontend VehicleInput → FastAPI request body ─────────────────────────
function buildRequest(input: VehicleInput): PredictRequest {
  return {
    mass_kg: input.mass,
    engine_displacement_cc: input.engineDisplacement,
    engine_power_kw: input.enginePower,
    fuel_type: input.fuelType,
  };
}

// ─── Main prediction call ──────────────────────────────────────────────────────
export async function predictFuelConsumption(
  input: VehicleInput
): Promise<PredictionResult> {
  const body = buildRequest(input);

  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10000),
    });
  } catch (networkError) {
    throw new Error(
      'Cannot reach the prediction API. Make sure the FastAPI server is running on ' +
        API_BASE_URL +
        '.'
    );
  }

  if (!res.ok) {
    let detail = `Server returned ${res.status}`;
    try {
      const json = await res.json();
      if (json?.detail) detail = json.detail;
    } catch {
      // ignore parse error
    }
    throw new Error(detail);
  }

  const data: PredictApiResponse = await res.json();

  if (!data.success) {
    throw new Error('The API returned success: false. Check the server logs.');
  }

  return {
    predictedConsumption: data.predicted_fuel_consumption,
    unit: data.unit,
    modelName: data.model,
    vehicleInput: input,
    isLiveModel: !data.demo_mode,
    isDemoMode: data.demo_mode,
    demoNote: data.demo_note ?? '',
  };
}

// ─── Future endpoints (prepared, not yet active) ───────────────────────────────
// These will be wired up once the backend exposes them.

// GET /api/model-metrics
export async function fetchModelMetrics() {
  const res = await fetch(`${API_BASE_URL}/api/model-metrics`);
  if (!res.ok) throw new Error('Model metrics endpoint not available yet.');
  return res.json();
}

// GET /api/analytics
export async function fetchAnalytics() {
  const res = await fetch(`${API_BASE_URL}/api/analytics`);
  if (!res.ok) throw new Error('Analytics endpoint not available yet.');
  return res.json();
}

// GET /api/feature-importance
export async function fetchFeatureImportance() {
  const res = await fetch(`${API_BASE_URL}/api/feature-importance`);
  if (!res.ok) throw new Error('Feature importance endpoint not available yet.');
  return res.json();
}
