import type {
  ConsumptionDistributionPoint,
  FuelTypeAvgPoint,
  ScatterPoint,
  FuelModeComparisonPoint,
} from '../types';

// ─── NOTE ─────────────────────────────────────────────────────────────────────
// All analytics data below is illustrative sample data only.
// Replace each dataset by calling GET /api/analytics once the backend is live.
// The shapes match the types used by the chart components.

// ─── Fuel consumption distribution ───────────────────────────────────────────
export const CONSUMPTION_DISTRIBUTION: ConsumptionDistributionPoint[] = [
  { range: '1–2', count: 42 },
  { range: '2–3', count: 118 },
  { range: '3–4', count: 265 },
  { range: '4–5', count: 410 },
  { range: '5–6', count: 523 },
  { range: '6–7', count: 487 },
  { range: '7–8', count: 362 },
  { range: '8–9', count: 241 },
  { range: '9–10', count: 148 },
  { range: '10–12', count: 95 },
  { range: '12+', count: 38 },
];

// ─── Average consumption by fuel type ────────────────────────────────────────
export const FUEL_TYPE_AVG: FuelTypeAvgPoint[] = [
  { fuelType: 'Petrol', avgConsumption: 6.8, count: 1240 },
  { fuelType: 'Diesel', avgConsumption: 5.4, count: 980 },
  { fuelType: 'Petrol/Electric', avgConsumption: 4.1, count: 320 },
  { fuelType: 'Diesel/Electric', avgConsumption: 3.6, count: 115 },
  { fuelType: 'LPG', avgConsumption: 7.9, count: 88 },
  { fuelType: 'E85', avgConsumption: 9.2, count: 52 },
  { fuelType: 'Natural Gas', avgConsumption: 5.1, count: 37 },
  { fuelType: 'Hydrogen', avgConsumption: 1.2, count: 12 },
  { fuelType: 'Electric', avgConsumption: 1.8, count: 145 },
];

// ─── Engine power vs fuel consumption (sample scatter) ───────────────────────
export const POWER_VS_CONSUMPTION: ScatterPoint[] = [
  { x: 44, y: 3.8 }, { x: 55, y: 4.2 }, { x: 66, y: 5.1 },
  { x: 74, y: 5.6 }, { x: 85, y: 6.0 }, { x: 96, y: 6.4 },
  { x: 103, y: 6.9 }, { x: 110, y: 7.2 }, { x: 125, y: 7.8 },
  { x: 132, y: 8.1 }, { x: 147, y: 8.7 }, { x: 162, y: 9.2 },
  { x: 184, y: 10.1 }, { x: 206, y: 11.3 }, { x: 235, y: 12.4 },
  { x: 265, y: 13.8 }, { x: 294, y: 15.2 }, { x: 331, y: 17.1 },
  { x: 370, y: 18.9 }, { x: 419, y: 21.3 },
];

// ─── Vehicle mass vs fuel consumption (sample scatter) ───────────────────────
export const MASS_VS_CONSUMPTION: ScatterPoint[] = [
  { x: 900, y: 3.9 }, { x: 1050, y: 4.6 }, { x: 1150, y: 5.1 },
  { x: 1250, y: 5.8 }, { x: 1350, y: 6.3 }, { x: 1450, y: 6.9 },
  { x: 1550, y: 7.4 }, { x: 1650, y: 8.0 }, { x: 1750, y: 8.7 },
  { x: 1850, y: 9.2 }, { x: 1950, y: 9.8 }, { x: 2100, y: 10.6 },
  { x: 2300, y: 11.9 }, { x: 2500, y: 13.1 }, { x: 2800, y: 15.4 },
];

// ─── Engine displacement vs fuel consumption (sample scatter) ─────────────────
export const DISPLACEMENT_VS_CONSUMPTION: ScatterPoint[] = [
  { x: 800, y: 3.6 }, { x: 1000, y: 4.1 }, { x: 1200, y: 4.8 },
  { x: 1400, y: 5.4 }, { x: 1600, y: 6.0 }, { x: 1800, y: 6.6 },
  { x: 2000, y: 7.2 }, { x: 2200, y: 7.9 }, { x: 2500, y: 8.8 },
  { x: 2800, y: 9.6 }, { x: 3000, y: 10.4 }, { x: 3500, y: 12.1 },
  { x: 4000, y: 14.3 }, { x: 4500, y: 16.2 }, { x: 5000, y: 18.7 },
];

// ─── Fuel mode comparison ─────────────────────────────────────────────────────
// Categories should be confirmed from the Fm column encoding in the dataset.
export const FUEL_MODE_COMPARISON: FuelModeComparisonPoint[] = [
  { mode: 'Manual (M)', avgConsumption: 6.1, count: 1180 },
  { mode: 'Automatic (A)', avgConsumption: 7.2, count: 1420 },
  { mode: 'Semi-auto (S)', avgConsumption: 6.8, count: 540 },
  { mode: 'CVT', avgConsumption: 5.9, count: 230 },
];
