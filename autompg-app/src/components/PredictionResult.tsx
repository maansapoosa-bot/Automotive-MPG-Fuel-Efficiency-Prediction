import { CheckCircle, AlertTriangle, XCircle, Fuel, Weight, Zap, Settings, FlaskConical } from 'lucide-react';
import type { PredictionResult, PredictionState } from '../types';
import { FUEL_TYPE_LABELS, FUEL_MODE_OPTIONS } from '../data/fuelOptions';

interface Props { state: PredictionState; onReset: () => void; }

function EfficiencyGauge({ value, unit }: { value: number; unit: string }) {
  // MPG: higher = better (20–70 typical range)
  // L/100km: lower = better (3–15 typical range)
  const isMPG = unit.toLowerCase().includes('mpg');

  let pct: number;
  let color: string;
  let label: string;

  if (isMPG) {
    // 20 MPG = poor, 70 MPG = excellent
    pct = Math.min(100, Math.max(0, ((value - 20) / 50) * 100));
    color = value >= 55 ? '#16a34a' : value >= 40 ? '#d97706' : '#dc2626';
    label = value >= 55 ? 'Excellent' : value >= 40 ? 'Good' : value >= 30 ? 'Average' : 'Low';
  } else {
    // L/100km: lower = better
    const max = 15;
    pct = Math.min(100, Math.max(0, (1 - value / max) * 100));
    color = value < 5 ? '#16a34a' : value < 9 ? '#d97706' : '#dc2626';
    label = value < 5 ? 'Excellent' : value < 7 ? 'Good' : value < 9 ? 'Average' : 'High';
  }

  const arcLen = 157;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
      <p style={{ fontSize: 10, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.07em' }}>Efficiency</p>
      <div style={{ position: 'relative', width: 120, height: 64, overflow: 'hidden' }}>
        <svg viewBox="0 0 120 60" style={{ width: '100%' }}>
          <path d="M10,55 A50,50 0 0,1 110,55" fill="none" stroke="#f3f4f6" strokeWidth="8" strokeLinecap="round"/>
          <path d="M10,55 A50,50 0 0,1 110,55" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round"
            strokeDasharray={`${(pct/100)*arcLen} ${arcLen}`}
            style={{ filter: `drop-shadow(0 0 4px ${color}60)` }}/>
        </svg>
        <div style={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)', textAlign: 'center' }}>
          <span style={{ fontSize: 11, fontWeight: 700, color }}>{label}</span>
        </div>
      </div>
    </div>
  );
}

function SpecRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '8px 0', borderBottom: '1px solid #f5f5f5' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#9ca3af' }}>
        {icon}<span style={{ fontSize: 13, color: '#6b7280' }}>{label}</span>
      </div>
      <span style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>{value}</span>
    </div>
  );
}

function ResultCard({ result }: { result: PredictionResult }) {
  const fuelLabel = FUEL_TYPE_LABELS[result.vehicleInput.fuelType] ?? result.vehicleInput.fuelType;
  const modeLabel = FUEL_MODE_OPTIONS.find(o => o.value === result.vehicleInput.fuelMode)?.label ?? result.vehicleInput.fuelMode;

  return (
    <div style={{ animation: 'slideUp 0.4s ease-out' }}>
      {/* Badge */}
      {result.isDemoMode ? (
        <div style={{
          display: 'flex', alignItems: 'flex-start', gap: 8, padding: '10px 14px',
          borderRadius: 8, marginBottom: 14,
          background: '#fffbeb', border: '1px solid #fde68a', fontSize: 12, fontWeight: 600, color: '#92400e',
        }}>
          <FlaskConical style={{ width: 13, height: 13, flexShrink: 0, marginTop: 1, color: '#d97706' }} />
          <span>Physics-based estimate — model file not yet loaded. Place <code style={{ background: 'rgba(0,0,0,0.06)', padding: '1px 5px', borderRadius: 4, fontSize: 11 }}>fuel_efficiency_model.pkl</code> in <code style={{ background: 'rgba(0,0,0,0.06)', padding: '1px 5px', borderRadius: 4, fontSize: 11 }}>backend/</code> for live predictions.</span>
        </div>
      ) : (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8, padding: '8px 14px',
          borderRadius: 8, marginBottom: 14,
          background: '#f0fdf4', border: '1px solid #bbf7d0', fontSize: 12, fontWeight: 600, color: '#15803d',
        }}>
          <CheckCircle style={{ width: 13, height: 13, color: '#16a34a' }} />
          Live model — {result.modelName}
        </div>
      )}

      {/* Main result */}
      <div style={{ background: '#fafafa', border: '1px solid #e5e7eb', borderRadius: 14, padding: '20px 24px', marginBottom: 14 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div>
            <p style={{ fontSize: 10, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 6 }}>Predicted Fuel Consumption</p>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span style={{ fontSize: 44, fontWeight: 900, fontFamily: 'Manrope,Inter,system-ui', letterSpacing: '-0.03em', background: 'linear-gradient(135deg,#f97316,#dc2626)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                {result.predictedConsumption.toFixed(2)}
              </span>
              <span style={{ fontSize: 15, color: '#9ca3af', fontWeight: 500 }}>{result.unit}</span>
            </div>
          </div>
          <EfficiencyGauge value={result.predictedConsumption} unit={result.unit} />
        </div>
      </div>

      {/* Demo note */}
      {result.isDemoMode && result.demoNote && (
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '10px 14px', borderRadius: 10, marginBottom: 14, background: '#fffbeb', border: '1px solid #fde68a' }}>
          <AlertTriangle style={{ width: 13, height: 13, color: '#d97706', flexShrink: 0, marginTop: 1 }}/>
          <p style={{ fontSize: 11, color: '#78350f', lineHeight: 1.6, margin: 0 }}>
            This estimate comes from a physics-based formula, not the trained model.
            Place <strong>fuel_efficiency_model.pkl</strong> inside the <strong>backend/</strong> folder and restart the server to enable live predictions.
          </p>
        </div>
      )}

      {/* Disclaimer */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, padding: '10px 14px', borderRadius: 10, marginBottom: 14, background: '#f5f5f5', border: '1px solid #f3f4f6' }}>
        <AlertTriangle style={{ width: 12, height: 12, color: '#9ca3af', flexShrink: 0, marginTop: 1 }}/>
        <p style={{ fontSize: 11, color: '#9ca3af', lineHeight: 1.6, margin: 0 }}>Real-world consumption varies with driving conditions, load, temperature, and driver behaviour. This is an estimate, not a certified value.</p>
      </div>

      {/* Spec summary */}
      <div style={{ background: '#fff', border: '1px solid #f3f4f6', borderRadius: 12, padding: '14px 18px' }}>
        <p style={{ fontSize: 10, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>Vehicle Specification</p>
        <SpecRow icon={<Weight style={{ width: 13, height: 13 }}/>} label="Mass" value={`${result.vehicleInput.mass.toLocaleString()} kg`}/>
        <SpecRow icon={<Settings style={{ width: 13, height: 13 }}/>} label="Displacement" value={`${result.vehicleInput.engineDisplacement.toLocaleString()} cm³`}/>
        <SpecRow icon={<Zap style={{ width: 13, height: 13 }}/>} label="Engine Power" value={`${result.vehicleInput.enginePower} kW`}/>
        <SpecRow icon={<Fuel style={{ width: 13, height: 13 }}/>} label="Fuel Type" value={fuelLabel}/>
        {result.vehicleInput.fuelMode && <SpecRow icon={<Settings style={{ width: 13, height: 13 }}/>} label="Fuel Mode" value={modeLabel}/>}
      </div>
    </div>
  );
}

function ErrorCard({ message, onReset }: { message: string; onReset: () => void }) {
  return (
    <div style={{ animation: 'fadeIn 0.4s ease-out' }}>
      <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, padding: '16px 20px', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
          <XCircle style={{ width: 18, height: 18, color: '#dc2626', flexShrink: 0, marginTop: 1 }}/>
          <div>
            <p style={{ fontSize: 14, fontWeight: 700, color: '#dc2626', marginBottom: 4 }}>Prediction Failed</p>
            <p style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.6, margin: 0 }}>{message}</p>
          </div>
        </div>
      </div>
      <button onClick={onReset} className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>Try Again</button>
    </div>
  );
}

function IdleState() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 0', textAlign: 'center', gap: 14 }}>
      <div style={{ width: 52, height: 52, borderRadius: 16, background: '#f5f5f5', border: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Fuel style={{ width: 22, height: 22, color: '#d1d5db' }}/>
      </div>
      <div>
        <p style={{ fontSize: 14, fontWeight: 600, color: '#6b7280' }}>No prediction yet</p>
        <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}>Fill in the specs and click Predict.</p>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '48px 0', gap: 14 }}>
      <div style={{ width: 36, height: 36, borderRadius: '50%', border: '3px solid #fed7aa', borderTopColor: '#f97316', animation: 'spin 0.8s linear infinite' }}/>
      <p style={{ fontSize: 13, color: '#9ca3af' }}>Sending to prediction API…</p>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

export default function PredictionResult({ state, onReset }: Props) {
  if (state.status === 'loading') return <LoadingState/>;
  if (state.status === 'error' && state.error) return <ErrorCard message={state.error} onReset={onReset}/>;
  if (state.status === 'success' && state.result) return <ResultCard result={state.result}/>;
  return <IdleState/>;
}
