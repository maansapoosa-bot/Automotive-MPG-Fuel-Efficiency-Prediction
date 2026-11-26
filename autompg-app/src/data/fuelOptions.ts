import type { FuelType, FuelMode } from '../types';

export interface FuelTypeOption {
  value: FuelType;
  label: string;
  description: string;
}

export interface FuelModeOption {
  value: FuelMode;
  label: string;
  description: string;
}

// These match the Ft categories in the trained dataset.
// Update labels/descriptions if the dataset uses different encodings.
export const FUEL_TYPE_OPTIONS: FuelTypeOption[] = [
  {
    value: 'Petrol',
    label: 'Petrol',
    description: 'Conventional petrol / gasoline engine',
  },
  {
    value: 'Diesel',
    label: 'Diesel',
    description: 'Conventional diesel engine',
  },
  {
    value: 'Petrol/Electric',
    label: 'Petrol / Electric (Hybrid)',
    description: 'Petrol–electric hybrid drivetrain',
  },
  {
    value: 'Diesel/Electric',
    label: 'Diesel / Electric (Hybrid)',
    description: 'Diesel–electric hybrid drivetrain',
  },
  {
    value: 'LPG',
    label: 'LPG',
    description: 'Liquefied petroleum gas',
  },
  {
    value: 'E85',
    label: 'E85 (Ethanol)',
    description: 'E85 ethanol flex-fuel blend',
  },
  {
    value: 'Natural Gas',
    label: 'Natural Gas (CNG)',
    description: 'Compressed natural gas',
  },
  {
    value: 'Hydrogen',
    label: 'Hydrogen',
    description: 'Hydrogen fuel cell or combustion',
  },
  {
    value: 'Electric',
    label: 'Electric (BEV)',
    description: 'Battery electric vehicle',
  },
];

// Fuel mode is a display-only field — not used as a model input feature.
// Categories should be confirmed from the dataset's Fm column encoding.
export const FUEL_MODE_OPTIONS: FuelModeOption[] = [
  { value: 'M', label: 'Manual (M)', description: 'Manual transmission' },
  { value: 'A', label: 'Automatic (A)', description: 'Automatic transmission' },
  { value: 'S', label: 'Semi-automatic (S)', description: 'Semi-automatic / dual-clutch' },
  { value: 'CVT', label: 'CVT', description: 'Continuously variable transmission' },
];

// Map FuelType value → display label (for result cards)
export const FUEL_TYPE_LABELS: Record<FuelType, string> = Object.fromEntries(
  FUEL_TYPE_OPTIONS.map((o) => [o.value, o.label])
) as Record<FuelType, string>;
