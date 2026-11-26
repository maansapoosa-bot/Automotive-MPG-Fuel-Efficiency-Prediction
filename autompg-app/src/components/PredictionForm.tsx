import { useState } from 'react';
import { Zap, ChevronDown, AlertCircle, Info } from 'lucide-react';
import type { VehicleFormInput, VehicleInput, FuelType, FuelMode } from '../types';
import { FUEL_TYPE_OPTIONS, FUEL_MODE_OPTIONS } from '../data/fuelOptions';

interface Props { onSubmit: (input: VehicleInput) => void; isLoading: boolean; }
const INITIAL: VehicleFormInput = { mass: '', engineDisplacement: '', enginePower: '', fuelType: '', fuelMode: '' };

interface FieldError { mass?: string; engineDisplacement?: string; enginePower?: string; fuelType?: string; }

function validate(form: VehicleFormInput): FieldError {
  const e: FieldError = {};
  const mass = Number(form.mass);
  if (!form.mass.trim()) e.mass = 'Vehicle mass is required.';
  else if (isNaN(mass) || mass <= 0) e.mass = 'Mass must be a positive number.';
  else if (mass < 100 || mass > 10000) e.mass = 'Mass should be 100–10,000 kg.';
  const ec = Number(form.engineDisplacement);
  if (!form.engineDisplacement.trim()) e.engineDisplacement = 'Engine displacement is required.';
  else if (isNaN(ec) || ec <= 0) e.engineDisplacement = 'Must be a positive number.';
  const ep = Number(form.enginePower);
  if (!form.enginePower.trim()) e.enginePower = 'Engine power is required.';
  else if (isNaN(ep) || ep <= 0) e.enginePower = 'Must be a positive number.';
  if (!form.fuelType) e.fuelType = 'Fuel type is required.';
  return e;
}

function InputRow({ id, label, unit, placeholder, helper, value, error, onChange, disabled }: {
  id: string; label: string; unit: string; placeholder: string; helper: string;
  value: string; error?: string; onChange: (v: string) => void; disabled?: boolean;
}) {
  return (
    <div>
      <label htmlFor={id} className="label-text">
        {label} <span style={{ color: '#9ca3af', fontWeight: 400 }}>({unit})</span>
      </label>
      <div style={{ position: 'relative' }}>
        <input id={id} type="number" min="0" step="any" value={value} onChange={e => onChange(e.target.value)}
          placeholder={placeholder} disabled={disabled} aria-invalid={!!error}
          className="input-field"
          style={{ paddingRight: '3.5rem', borderColor: error ? '#fca5a5' : undefined }}/>
        <span style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 11, color: '#9ca3af', pointerEvents: 'none' }}>{unit}</span>
      </div>
      {error
        ? <p role="alert" style={{ marginTop: 4, fontSize: 12, color: '#dc2626', display: 'flex', alignItems: 'center', gap: 4 }}><AlertCircle style={{ width: 12, height: 12 }}/>{error}</p>
        : <p style={{ marginTop: 4, fontSize: 11, color: '#9ca3af' }}>{helper}</p>}
    </div>
  );
}

export default function PredictionForm({ onSubmit, isLoading }: Props) {
  const [form, setForm] = useState<VehicleFormInput>(INITIAL);
  const [errors, setErrors] = useState<FieldError>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  function set(field: keyof VehicleFormInput, v: string) {
    const updated = { ...form, [field]: v };
    setForm(updated);
    if (touched[field]) { const e = validate(updated); setErrors(p => ({ ...p, [field]: e[field as keyof FieldError] })); }
  }

  function blur(field: string) {
    setTouched(p => ({ ...p, [field]: true }));
    const e = validate(form);
    setErrors(p => ({ ...p, [field]: e[field as keyof FieldError] }));
  }

  function handleSubmit(evt: React.FormEvent) {
    evt.preventDefault();
    setTouched({ mass: true, engineDisplacement: true, enginePower: true, fuelType: true });
    const e = validate(form);
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    onSubmit({ mass: Number(form.mass), engineDisplacement: Number(form.engineDisplacement), enginePower: Number(form.enginePower), fuelType: form.fuelType as FuelType, fuelMode: (form.fuelMode || 'M') as FuelMode });
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {/* Info banner */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 14px', borderRadius: 10, marginBottom: 20, background: '#eff6ff', border: '1px solid #bfdbfe' }}>
        <Info style={{ width: 14, height: 14, color: '#2563eb', flexShrink: 0, marginTop: 1 }}/>
        <p style={{ fontSize: 12, color: '#1d4ed8', lineHeight: 1.6, margin: 0 }}>
          Posts to the FastAPI backend. Backend uses demo mode if the trained model file is absent.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div onBlur={() => blur('mass')}>
          <InputRow id="mass" label="Vehicle Mass" unit="kg" placeholder="e.g. 1450"
            helper="Total vehicle mass including standard equipment"
            value={form.mass} error={errors.mass} onChange={v => set('mass', v)} disabled={isLoading}/>
        </div>
        <div onBlur={() => blur('engineDisplacement')}>
          <InputRow id="engineDisplacement" label="Engine Displacement" unit="cm³" placeholder="e.g. 1998"
            helper="Total swept volume of all engine cylinders"
            value={form.engineDisplacement} error={errors.engineDisplacement} onChange={v => set('engineDisplacement', v)} disabled={isLoading}/>
        </div>
        <div onBlur={() => blur('enginePower')}>
          <InputRow id="enginePower" label="Engine Power" unit="kW" placeholder="e.g. 110"
            helper="Maximum rated engine output power"
            value={form.enginePower} error={errors.enginePower} onChange={v => set('enginePower', v)} disabled={isLoading}/>
        </div>

        {/* Fuel Type */}
        <div onBlur={() => blur('fuelType')}>
          <label htmlFor="fuelType" className="label-text">
            Fuel Type <span style={{ color: '#9ca3af', fontWeight: 400 }}>(Ft)</span>
          </label>
          <div style={{ position: 'relative' }}>
            <select id="fuelType" value={form.fuelType} onChange={e => set('fuelType', e.target.value)}
              disabled={isLoading} className="select-field"
              style={{ borderColor: errors.fuelType ? '#fca5a5' : undefined }}>
              <option value="" disabled>Select fuel type…</option>
              {FUEL_TYPE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <ChevronDown style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, color: '#9ca3af', pointerEvents: 'none' }}/>
          </div>
          {errors.fuelType
            ? <p role="alert" style={{ marginTop: 4, fontSize: 12, color: '#dc2626', display: 'flex', alignItems: 'center', gap: 4 }}><AlertCircle style={{ width: 12, height: 12 }}/>{errors.fuelType}</p>
            : <p style={{ marginTop: 4, fontSize: 11, color: '#9ca3af' }}>Fuel technology — must match the dataset's Ft categories</p>}
        </div>

        {/* Fuel Mode */}
        <div>
          <label htmlFor="fuelMode" className="label-text">
            Fuel Mode <span style={{ color: '#9ca3af', fontWeight: 400 }}>(Fm — display only)</span>
          </label>
          <div style={{ position: 'relative' }}>
            <select id="fuelMode" value={form.fuelMode} onChange={e => set('fuelMode', e.target.value)} disabled={isLoading} className="select-field">
              <option value="">Not specified</option>
              {FUEL_MODE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
            <ChevronDown style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', width: 15, height: 15, color: '#9ca3af', pointerEvents: 'none' }}/>
          </div>
          <p style={{ marginTop: 4, fontSize: 11, color: '#9ca3af' }}>Transmission type — shown in results but not sent to the model</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, marginTop: 24, flexWrap: 'wrap' }}>
        <button type="submit" disabled={isLoading} className="btn-primary"
          style={{ flex: 1, justifyContent: 'center', padding: '12px 24px', fontSize: 14 }}>
          {isLoading
            ? <><svg style={{ width: 15, height: 15, animation: 'spin 1s linear infinite' }} viewBox="0 0 24 24" fill="none"><circle style={{ opacity: 0.25 }} cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path style={{ opacity: 0.75 }} fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>Predicting…</>
            : <><Zap style={{ width: 15, height: 15 }}/>Predict Fuel Consumption</>}
        </button>
        <button type="button" onClick={() => { setForm(INITIAL); setErrors({}); setTouched({}); }} disabled={isLoading}
          className="btn-secondary" style={{ width: 90, justifyContent: 'center' }}>Reset</button>
      </div>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </form>
  );
}
