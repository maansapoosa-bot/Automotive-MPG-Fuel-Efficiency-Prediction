// ─── Vehicle Input ─────────────────────────────────────────────────────────────
// Matches the exact 4 features used by the trained Random Forest pipeline:
// m (kg), ec (cm3), ep (KW), Ft

export type FuelType =
  | 'Petrol'
  | 'Diesel'
  | 'Petrol/Electric'
  | 'Diesel/Electric'
  | 'LPG'
  | 'E85'
  | 'Natural Gas'
  | 'Hydrogen'
  | 'Electric';

// Fuel mode is NOT a model feature but kept for display purposes in the UI
export type FuelMode = 'M' | 'A' | 'S' | 'CVT';

// What the form collects
export interface VehicleFormInput {
  mass: string;               // m (kg) — user string before validation
  engineDisplacement: string; // ec (cm3)
  enginePower: string;        // ep (KW)
  fuelType: FuelType | '';
  fuelMode: FuelMode | '';    // display only, not sent to model
}

// Validated, typed form values
export interface VehicleInput {
  mass: number;               // m (kg)
  engineDisplacement: number; // ec (cm3)
  enginePower: number;        // ep (KW)
  fuelType: FuelType;
  fuelMode: FuelMode;
}

// ─── API request shape (matches FastAPI backend) ─────────────────────────────

export interface PredictRequest {
  mass_kg: number;
  engine_displacement_cc: number;
  engine_power_kw: number;
  fuel_type: string;
}

// ─── API response shape ───────────────────────────────────────────────────────

export interface PredictApiResponse {
  success: boolean;
  predicted_fuel_consumption: number;
  unit: string;
  model: string;
  demo_mode: boolean;
  demo_note: string;
}

// ─── Frontend prediction state ────────────────────────────────────────────────

export interface PredictionResult {
  predictedConsumption: number;
  unit: string;
  modelName: string;
  vehicleInput: VehicleInput;
  isLiveModel: boolean;
  isDemoMode: boolean;
  demoNote: string;
}

export interface PredictionState {
  status: 'idle' | 'loading' | 'success' | 'error';
  result: PredictionResult | null;
  error: string | null;
}

// ─── Model Metrics (real values from training) ────────────────────────────────

export interface ModelMetrics {
  mae: number;
  rmse: number;
  r2: number;
  isPlaceholder: false;
}

export interface ModelMetricsPlaceholder {
  isPlaceholder: true;
}

export type ModelMetricsState = ModelMetrics | ModelMetricsPlaceholder;

export interface ModelComparisonRow {
  modelName: string;
  mae: number | null;
  rmse: number | null;
  r2: number | null;
  notes: string;
  isBest: boolean;
}

// ─── Analytics data shapes ────────────────────────────────────────────────────

export interface ConsumptionDistributionPoint {
  range: string;
  count: number;
}

export interface FuelTypeAvgPoint {
  fuelType: string;
  avgConsumption: number;
  count: number;
}

export interface ScatterPoint {
  x: number;
  y: number;
  label?: string;
}

export interface FuelModeComparisonPoint {
  mode: string;
  avgConsumption: number;
  count: number;
}

export interface FeatureImportanceItem {
  feature: string;
  displayName: string;
  importance: number;
  description: string;
}

export interface ActualVsPredictedPoint {
  actual: number;
  predicted: number;
}

export interface ResidualPoint {
  predicted: number;
  residual: number;
}

// ─── UI helpers ───────────────────────────────────────────────────────────────

export interface WorkflowStep {
  step: number;
  title: string;
  description: string;
  iconName: string;
}

export interface TechStackItem {
  category: string;
  tools: string[];
}
