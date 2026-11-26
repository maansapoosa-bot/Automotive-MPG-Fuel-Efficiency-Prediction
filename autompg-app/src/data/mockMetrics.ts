import type {
  ModelMetrics,
  ModelComparisonRow,
  ActualVsPredictedPoint,
  ResidualPoint,
  FeatureImportanceItem,
} from '../types';

// ─── Real evaluation results from the trained Random Forest pipeline ──────────
// Source: Jupyter Notebook model evaluation on held-out test set.
export const REAL_MODEL_METRICS: ModelMetrics = {
  mae: 0.3355,
  rmse: 0.5243,
  r2: 0.9117,
  isPlaceholder: false,
};

// ─── Model comparison table ───────────────────────────────────────────────────
// Other rows are illustrative placeholders pending full model experimentation.
export const MODEL_COMPARISON: ModelComparisonRow[] = [
  {
    modelName: 'Random Forest Regressor',
    mae: 0.3355,
    rmse: 0.5243,
    r2: 0.9117,
    notes: 'Selected model — trained pipeline with OHE + median imputation',
    isBest: true,
  },
  {
    modelName: 'Linear Regression',
    mae: null,
    rmse: null,
    r2: null,
    notes: 'Baseline — results pending',
    isBest: false,
  },
  {
    modelName: 'Gradient Boosting',
    mae: null,
    rmse: null,
    r2: null,
    notes: 'Experimental — results pending',
    isBest: false,
  },
  {
    modelName: 'Ridge Regression',
    mae: null,
    rmse: null,
    r2: null,
    notes: 'Regularised baseline — results pending',
    isBest: false,
  },
];

// ─── Feature importance ───────────────────────────────────────────────────────
// Values are illustrative placeholders. Replace with model.feature_importances_ output.
export const FEATURE_IMPORTANCE: FeatureImportanceItem[] = [
  {
    feature: 'ep (KW)',
    displayName: 'Engine Power (kW)',
    importance: 0.38,
    description: 'Engine output power — strongest predictor of fuel demand',
  },
  {
    feature: 'ec (cm3)',
    displayName: 'Engine Displacement (cm³)',
    importance: 0.31,
    description: 'Engine size — closely correlated with fuel burn',
  },
  {
    feature: 'm (kg)',
    displayName: 'Vehicle Mass (kg)',
    importance: 0.21,
    description: 'Heavier vehicles require more energy to move',
  },
  {
    feature: 'Ft',
    displayName: 'Fuel Type',
    importance: 0.10,
    description: 'Fuel technology affects combustion efficiency',
  },
];

// ─── Actual vs predicted scatter (illustrative sample) ───────────────────────
// Replace with real predictions from the test set once exported from the notebook.
export const ACTUAL_VS_PREDICTED: ActualVsPredictedPoint[] = [
  { actual: 4.2, predicted: 4.4 },
  { actual: 5.8, predicted: 5.6 },
  { actual: 7.1, predicted: 7.3 },
  { actual: 3.9, predicted: 4.0 },
  { actual: 6.5, predicted: 6.2 },
  { actual: 8.2, predicted: 7.9 },
  { actual: 5.0, predicted: 5.1 },
  { actual: 9.4, predicted: 9.0 },
  { actual: 4.7, predicted: 4.8 },
  { actual: 6.1, predicted: 6.4 },
  { actual: 7.8, predicted: 7.5 },
  { actual: 5.3, predicted: 5.5 },
  { actual: 10.2, predicted: 9.8 },
  { actual: 4.4, predicted: 4.3 },
  { actual: 6.9, predicted: 7.1 },
  { actual: 8.6, predicted: 8.3 },
  { actual: 5.6, predicted: 5.7 },
  { actual: 7.3, predicted: 7.0 },
  { actual: 3.7, predicted: 3.9 },
  { actual: 11.1, predicted: 10.6 },
  { actual: 5.9, predicted: 6.0 },
  { actual: 4.1, predicted: 4.2 },
  { actual: 8.9, predicted: 8.6 },
  { actual: 6.7, predicted: 6.5 },
  { actual: 7.5, predicted: 7.7 },
];

// ─── Residuals (illustrative sample) ─────────────────────────────────────────
export const RESIDUALS: ResidualPoint[] = ACTUAL_VS_PREDICTED.map((p) => ({
  predicted: p.predicted,
  residual: parseFloat((p.actual - p.predicted).toFixed(3)),
}));
