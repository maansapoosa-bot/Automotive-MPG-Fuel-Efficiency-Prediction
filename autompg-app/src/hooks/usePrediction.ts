import { useState, useCallback } from 'react';
import type { VehicleInput, PredictionState } from '../types';
import { predictFuelConsumption } from '../services/predictionService';

export function usePrediction() {
  const [state, setState] = useState<PredictionState>({
    status: 'idle',
    result: null,
    error: null,
  });

  const predict = useCallback(async (input: VehicleInput) => {
    setState({ status: 'loading', result: null, error: null });
    try {
      const result = await predictFuelConsumption(input);
      setState({ status: 'success', result, error: null });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
      setState({ status: 'error', result: null, error: message });
    }
  }, []);

  const reset = useCallback(() => {
    setState({ status: 'idle', result: null, error: null });
  }, []);

  return { state, predict, reset };
}
