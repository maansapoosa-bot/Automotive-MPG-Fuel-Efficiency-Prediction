import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import {
  CheckCircle, AlertTriangle, Info, ArrowRight,
  Loader, Database, Zap, Settings, Fuel,
} from 'lucide-react';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

// Static fallback data — from actual notebook / model
const STATIC_INFO = {
  algorithm: 'Random Forest Regressor',
  problem_type: 'Supervised Machine Learning — Regression',
  library: 'scikit-learn',
  pipeline_steps: [
    'Numerical missing-value imputation (median strategy)',
    'Categorical missing-value imputation (most_frequent strategy)',
    'One-hot encoding for Fuel Type (Ft)',
    'Random Forest Regressor',
  ],
  input_features: [
    { name: 'm (kg)',   description: 'Vehicle mass in kilograms',               type: 'numerical' },
    { name: 'ec (cm3)', description: 'Engine displacement in cubic centimetres', type: 'numerical' },
    { name: 'ep (KW)',  description: 'Engine power in kilowatts',                type: 'numerical' },
    { name: 'Ft',       description: 'Fuel type category',                       type: 'categorical' },
  ],
  target_variable: { name: 'Fuel consumption', unit: 'L/100km', description: 'Combined fuel consumption under standardised test conditions' },
  note: 'Fuel mode (Fm) is not used as a model input feature in the deployed pipeline.',
};

const STATIC_METRICS = {
  evaluation_set: 'Held-out test set (20% of modelling data)',
  metrics: {
    mae:  { value: 0.3355, unit: 'L/100km', description: 'Mean Absolute Error — average magnitude of prediction errors' },
    rmse: { value: 0.5243, unit: 'L/100km', description: 'Root Mean Squared Error — penalises large errors more heavily than MAE' },
    r2:   { value: 0.9116, unit: 'dimensionless', description: 'R² Score — proportion of variance explained by the model (1.0 = perfect)' },
  },
  source: 'Jupyter notebook model evaluation cell — actual results from training run',
  model_loaded: false,
};

const STATIC_IMPORTANCE = {
  available: false,
  reason: 'Place fuel_efficiency_model.pkl in the backend/ directory. The backend will extract feature importances directly from the trained Random Forest pipeline.',
  feature_importances: [] as { feature: string; importance: number }[],
};

function useApiWithFallback<T>(path: string, fallback: T) {
  const [data, setData]       = useState<T>(fallback);
  const [fromApi, setFromApi] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`${API_BASE}${path}`, { signal: AbortSignal.timeout(5000) })
      .then(r => { if (!r.ok) throw new Error(`${r.status}`); return r.json(); })
      .then(d => { if (!cancelled) { setData(d); setFromApi(true);  setLoading(false); } })
      .catch(() => { if (!cancelled) { setData(fallback); setFromApi(false); setLoading(false); } });
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  return { data, loading, fromApi };
}

// ── UI primitives ──────────────────────────────────────────────────────────────
function SectionLabel({ title }: { title: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '32px 0 16px' }}>
      <span style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.07em', whiteSpace: 'nowrap' }}>{title}</span>
      <div style={{ flex: 1, height: 1, background: '#e5e7eb' }} />
    </div>
  );
}

function Card({ title, subtitle, badge, children }: {
  title: string; subtitle?: string;
  badge?: { text: string; color: string; bg: string };
  children: React.ReactNode;
}) {
  return (
    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
      <div style={{ padding: '16px 20px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 2 }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: '#111827', fontFamily: 'Manrope,Inter,system-ui', margin: 0 }}>{title}</h3>
          {badge && (
            <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20, background: badge.bg, color: badge.color, border: `1px solid ${badge.color}40`, flexShrink: 0 }}>
              {badge.text}
            </span>
          )}
        </div>
        {subtitle && <p style={{ fontSize: 11, color: '#9ca3af', margin: '3px 0 0', lineHeight: 1.5 }}>{subtitle}</p>}
      </div>
      <div style={{ padding: '14px 20px 18px' }}>{children}</div>
    </div>
  );
}

function LoadingBox({ height = 120 }: { height?: number }) {
  return (
    <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, color: '#9ca3af' }}>
      <Loader style={{ width: 15, height: 15, animation: 'spin 1s linear infinite' }} />
      <span style={{ fontSize: 13 }}>Loading…</span>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

function Tip({ active, payload, label }: { active?: boolean; payload?: { value: number; name: string }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8, padding: '8px 12px', fontSize: 12, boxShadow: '0 2px 10px rgba(0,0,0,0.08)' }}>
      {label && <p style={{ color: '#6b7280', marginBottom: 4, fontWeight: 600, fontSize: 11 }}>{label}</p>}
      {payload.map(p => (
        <p key={p.name} style={{ margin: '2px 0', color: '#111827' }}>
          <span style={{ color: '#9ca3af' }}>{p.name}: </span>
          <strong>{typeof p.value === 'number' ? (p.value * 100).toFixed(1) + '%' : p.value}</strong>
        </p>
      ))}
    </div>
  );
}

// ── A. Model information ───────────────────────────────────────────────────────
function ModelInfoSection() {
  const { data, loading } = useApiWithFallback('/api/model/info', STATIC_INFO);

  if (loading) return <LoadingBox />;

  const featureIcons: Record<string, React.ReactNode> = {
    'm (kg)':   <Database style={{ width: 14, height: 14 }} />,
    'ec (cm3)': <Settings style={{ width: 14, height: 14 }} />,
    'ep (KW)':  <Zap style={{ width: 14, height: 14 }} />,
    'Ft':       <Fuel style={{ width: 14, height: 14 }} />,
  };

  const featureColors: Record<string, string> = {
    'm (kg)': '#f97316', 'ec (cm3)': '#6366f1', 'ep (KW)': '#059669', 'Ft': '#0284c7',
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12 }} className="lg:grid-cols-2">
      {/* Algorithm + pipeline */}
      <Card title="Algorithm & Pipeline" badge={{ text: 'Actual model', color: '#059669', bg: '#f0fdf4' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
          {[
            { label: 'Algorithm',     value: data.algorithm },
            { label: 'Problem type',  value: 'Regression' },
            { label: 'Library',       value: data.library },
            { label: 'Serialisation', value: 'joblib (.pkl)' },
          ].map(({ label, value }) => (
            <div key={label} style={{ background: '#f9fafb', borderRadius: 8, padding: '10px 12px' }}>
              <p style={{ fontSize: 10, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 3px' }}>{label}</p>
              <p style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: 0 }}>{value}</p>
            </div>
          ))}
        </div>
        <p style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>Pipeline Steps</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {data.pipeline_steps.map((step, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <span style={{ width: 18, height: 18, borderRadius: '50%', background: '#f97316', color: '#fff', fontSize: 9, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>{i + 1}</span>
              <p style={{ fontSize: 12, color: '#374151', margin: 0, lineHeight: 1.5 }}>{step}</p>
            </div>
          ))}
        </div>
        <div style={{ marginTop: 12, padding: '8px 12px', borderRadius: 8, background: '#eff6ff', border: '1px solid #bfdbfe', fontSize: 11, color: '#1d4ed8', lineHeight: 1.5 }}>
          <Info style={{ width: 12, height: 12, display: 'inline', marginRight: 6 }} />
          {data.note}
        </div>
      </Card>

      {/* Input features + target */}
      <Card title="Input Features & Target Variable" badge={{ text: 'Actual model', color: '#059669', bg: '#f0fdf4' }}>
        <p style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 }}>Input Features (4)</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
          {data.input_features.map(f => (
            <div key={f.name} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 8, background: '#f9fafb', border: '1px solid #f3f4f6' }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: `${featureColors[f.name]}15`, border: `1px solid ${featureColors[f.name]}30`, color: featureColors[f.name], display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                {featureIcons[f.name]}
              </div>
              <div>
                <p style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: 0, fontFamily: 'ui-monospace,monospace' }}>{f.name}</p>
                <p style={{ fontSize: 11, color: '#9ca3af', margin: 0 }}>{f.description}</p>
              </div>
              <span style={{ marginLeft: 'auto', fontSize: 10, padding: '2px 7px', borderRadius: 12, background: f.type === 'numerical' ? '#f0fdf4' : '#f5f3ff', color: f.type === 'numerical' ? '#059669' : '#6d28d9', border: `1px solid ${f.type === 'numerical' ? '#bbf7d0' : '#ddd6fe'}`, flexShrink: 0 }}>
                {f.type}
              </span>
            </div>
          ))}
        </div>
        <p style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>Target Variable</p>
        <div style={{ padding: '10px 14px', borderRadius: 8, background: '#fff4ee', border: '1px solid #fcc8a8' }}>
          <p style={{ fontSize: 14, fontWeight: 800, color: '#c2410c', margin: '0 0 3px', fontFamily: 'ui-monospace,monospace' }}>{data.target_variable.name}</p>
          <p style={{ fontSize: 12, color: '#6b7280', margin: 0 }}>{data.target_variable.description} · Unit: <strong>{data.target_variable.unit}</strong></p>
        </div>
      </Card>
    </div>
  );
}

// ── B. Model performance metrics ───────────────────────────────────────────────
function MetricsSection() {
  const { data, loading } = useApiWithFallback('/api/model/metrics', STATIC_METRICS);

  if (loading) return <LoadingBox />;

  const metricDisplay = [
    { key: 'mae',  label: 'MAE',       color: '#f97316', bg: '#fff4ee', border: '#fcc8a8',
      plain: "On average the model's prediction is off by this many L/100km. Lower is better." },
    { key: 'rmse', label: 'RMSE',      color: '#6366f1', bg: '#f5f3ff', border: '#ddd6fe',
      plain: 'Like MAE but penalises large errors more heavily. A model with rare big mistakes has higher RMSE than MAE.' },
    { key: 'r2',   label: 'R² Score',  color: '#059669', bg: '#f0fdf4', border: '#bbf7d0',
      plain: 'The proportion of variance in fuel consumption explained by the model. 1.0 = perfect; 0 = no better than predicting the mean.' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <CheckCircle style={{ width: 15, height: 15, color: '#059669' }} />
        <span style={{ fontSize: 13, fontWeight: 600, color: '#059669' }}>Real evaluation results — {data.evaluation_set}</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12, marginBottom: 16 }} className="sm:grid-cols-3">
        {metricDisplay.map(m => {
          const metric = data.metrics[m.key as keyof typeof data.metrics];
          return (
            <div key={m.key} style={{ background: m.bg, border: `1px solid ${m.border}`, borderRadius: 12, padding: '16px 20px' }}>
              <p style={{ fontSize: 10, fontWeight: 700, color: m.color, textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 4px' }}>{m.label}</p>
              <p style={{ fontSize: 32, fontWeight: 900, color: '#111827', fontFamily: 'Manrope,Inter,system-ui', letterSpacing: '-0.03em', lineHeight: 1, margin: '0 0 4px' }}>
                {metric.value.toFixed(4)}
              </p>
              <p style={{ fontSize: 11, color: '#9ca3af', margin: '0 0 10px' }}>Unit: {metric.unit}</p>
              <p style={{ fontSize: 11, color: '#6b7280', margin: 0, lineHeight: 1.55, borderTop: `1px solid ${m.border}`, paddingTop: 10 }}>
                {m.plain}
              </p>
            </div>
          );
        })}
      </div>

      <div style={{ padding: '10px 14px', borderRadius: 10, background: '#f9fafb', border: '1px solid #f3f4f6', fontSize: 12, color: '#6b7280', lineHeight: 1.6 }}>
        <strong style={{ color: '#374151' }}>Source:</strong> {data.source}
      </div>
    </div>
  );
}

// ── C. Pipeline diagram ────────────────────────────────────────────────────────
function PipelineDiagram() {
  const steps = [
    { label: 'Input Data',      color: '#f97316', bg: '#fff4ee', border: '#fcc8a8' },
    { label: 'Data Cleaning',   color: '#6366f1', bg: '#f5f3ff', border: '#ddd6fe' },
    { label: 'EDA',             color: '#0284c7', bg: '#f0f9ff', border: '#bae6fd' },
    { label: 'Feature Eng.',    color: '#7c3aed', bg: '#faf5ff', border: '#e9d5ff' },
    { label: 'Preprocessing',   color: '#059669', bg: '#f0fdf4', border: '#bbf7d0' },
    { label: 'Train/Test Split',color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
    { label: 'RF Training',     color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
    { label: 'Evaluation',      color: '#db2777', bg: '#fdf2f8', border: '#fbcfe8' },
    { label: 'Saved Model',     color: '#065f46', bg: '#ecfdf5', border: '#a7f3d0' },
    { label: 'FastAPI API',     color: '#1d4ed8', bg: '#eff6ff', border: '#bfdbfe' },
  ];

  return (
    <Card title="ML Pipeline — End to End" subtitle="Complete workflow from raw data to deployed prediction API"
      badge={{ text: 'Actual workflow', color: '#059669', bg: '#f0fdf4' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 4, marginTop: 4 }}>
        {steps.map((step, i) => (
          <div key={step.label} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <div style={{
              padding: '7px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600,
              color: step.color, background: step.bg, border: `1px solid ${step.border}`,
              whiteSpace: 'nowrap',
            }}>
              {step.label}
            </div>
            {i < steps.length - 1 && (
              <ArrowRight style={{ width: 14, height: 14, color: '#d1d5db', flexShrink: 0 }} />
            )}
          </div>
        ))}
      </div>
      <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }} className="sm:grid-cols-2">
        {[
          { label: 'Imputation strategy',   value: 'Median (numerical) · Most-frequent (categorical)' },
          { label: 'Encoding',              value: 'One-hot encoding for Fuel Type (Ft)' },
          { label: 'Train split',           value: '80% of 7.55M records' },
          { label: 'Test split',            value: '20% of 7.55M records (held out)' },
        ].map(({ label, value }) => (
          <div key={label} style={{ padding: '8px 12px', background: '#f9fafb', borderRadius: 8 }}>
            <p style={{ fontSize: 10, fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.07em', margin: '0 0 2px' }}>{label}</p>
            <p style={{ fontSize: 12, color: '#374151', fontWeight: 500, margin: 0 }}>{value}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

// ── D. Feature importance ──────────────────────────────────────────────────────
function FeatureImportanceSection() {
  const { data, loading } = useApiWithFallback('/api/model/feature-importance', STATIC_IMPORTANCE);

  if (loading) return <Card title="Feature Importance"><LoadingBox /></Card>;

  if (!data?.available || !data.feature_importances.length) {
    return (
      <Card title="Feature Importance" badge={{ text: 'Requires loaded model', color: '#d97706', bg: '#fffbeb' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '14px', borderRadius: 10, background: '#fffbeb', border: '1px solid #fde68a' }}>
          <Info style={{ width: 15, height: 15, color: '#d97706', flexShrink: 0, marginTop: 1 }} />
          <div>
            <p style={{ fontSize: 13, fontWeight: 600, color: '#92400e', margin: '0 0 4px' }}>Feature importance not yet available</p>
            <p style={{ fontSize: 12, color: '#78350f', lineHeight: 1.6, margin: 0 }}>
              {data?.reason ?? 'Place fuel_efficiency_model.pkl in the backend/ directory. The backend will extract feature importances directly from the trained Random Forest pipeline.'}
            </p>
            <p style={{ fontSize: 11, color: '#a16207', marginTop: 8, lineHeight: 1.5, margin: '8px 0 0' }}>
              Feature importance values will be computed from <code style={{ background: '#fff', padding: '1px 5px', borderRadius: 4, fontSize: 10 }}>rf_step.feature_importances_</code> in the loaded pipeline — no manual entry or placeholder percentages.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  // Model loaded — show real importances
  const top = data.feature_importances.slice(0, 15);
  const COLORS = ['#f97316','#6366f1','#059669','#0284c7','#d97706','#dc2626','#7c3aed','#db2777'];

  return (
    <Card title="Feature Importance" subtitle="From the trained Random Forest pipeline — model.feature_importances_"
      badge={{ text: 'Real model values', color: '#059669', bg: '#f0fdf4' }}>
      <ResponsiveContainer width="100%" height={Math.max(180, top.length * 24)}>
        <BarChart data={top} layout="vertical" margin={{ top: 4, right: 48, bottom: 4, left: 4 }}>
          <XAxis type="number" tickFormatter={v => `${(v * 100).toFixed(1)}%`}
            tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="feature"
            tick={{ fill: '#6b7280', fontSize: 11 }} axisLine={false} tickLine={false} width={170} />
          <Tooltip content={<Tip />} cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
          <Bar dataKey="importance" name="Importance" radius={[0, 4, 4, 0]} maxBarSize={22}>
            {top.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}

// ── E. Limitations ─────────────────────────────────────────────────────────────
function LimitationsSection() {
  const items = [
    {
      icon: <AlertTriangle style={{ width: 16, height: 16 }} />,
      title: 'Unusual vehicle configurations',
      body: 'Predictions are less accurate for vehicles with characteristics outside the typical range seen during training. Unusual Petrol/Electric records showed MAE of 1.49 vs 0.33 for normal records.',
      color: '#d97706', bg: '#fffbeb', border: '#fde68a',
    },
    {
      icon: <Info style={{ width: 16, height: 16 }} />,
      title: 'Performance varies by fuel category',
      body: 'The model performs differently across fuel types. Electric and Hydrogen vehicles have near-zero or zero L/100km fuel consumption and may behave differently in the model than conventional vehicles.',
      color: '#6366f1', bg: '#f5f3ff', border: '#ddd6fe',
    },
    {
      icon: <Info style={{ width: 16, height: 16 }} />,
      title: 'Estimates, not official certification values',
      body: 'Predictions are machine learning estimates based on training data patterns. They are not official type-approval or certification values. Real-world consumption also varies with driving conditions, load, temperature, and driver behaviour.',
      color: '#0284c7', bg: '#f0f9ff', border: '#bae6fd',
    },
    {
      icon: <Info style={{ width: 16, height: 16 }} />,
      title: 'Four features only',
      body: 'The deployed model uses only four features: vehicle mass, engine displacement, engine power, and fuel type. Other real-world factors (aerodynamics, tyre resistance, gearbox ratios) are not captured.',
      color: '#059669', bg: '#f0fdf4', border: '#bbf7d0',
    },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 10 }} className="sm:grid-cols-2">
      {items.map(item => (
        <div key={item.title} style={{ background: item.bg, border: `1px solid ${item.border}`, borderRadius: 12, padding: '14px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, color: item.color }}>
            {item.icon}
            <p style={{ fontSize: 13, fontWeight: 700, color: item.color, margin: 0 }}>{item.title}</p>
          </div>
          <p style={{ fontSize: 12, color: '#374151', lineHeight: 1.65, margin: 0 }}>{item.body}</p>
        </div>
      ))}
    </div>
  );
}

// ── page ───────────────────────────────────────────────────────────────────────
export default function ModelPage() {
  return (
    <div style={{ background: '#f7f8fa', minHeight: '100vh', paddingTop: 72, paddingBottom: 56 }}>

      {/* Hero banner */}
      <div style={{
        position: 'relative', overflow: 'hidden', height: 140,
        backgroundImage: 'url(https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=1600&q=70&auto=format&fit=crop)',
        backgroundSize: 'cover', backgroundPosition: 'center 40%',
      }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(247,248,250,0.97) 0%, rgba(247,248,250,0.82) 45%, rgba(247,248,250,0.5) 75%, rgba(247,248,250,0.3) 100%)' }} />
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 48, background: 'linear-gradient(to top, #f7f8fa, transparent)' }} />
        <div className="page-container" style={{ position: 'relative', zIndex: 1, paddingTop: 24 }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: '#e8521a', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>Model</p>
          <h1 style={{ fontSize: 24, fontWeight: 900, color: '#1a1a2e', fontFamily: 'Manrope,Inter,system-ui', letterSpacing: '-0.025em', margin: 0 }}>
            Random Forest — Model Information & Evaluation
          </h1>
        </div>
      </div>

      <div className="page-container" style={{ paddingTop: 24 }}>

        <SectionLabel title="A — Model Information" />
        <ModelInfoSection />

        <SectionLabel title="B — Model Performance" />
        <MetricsSection />

        <SectionLabel title="C — ML Pipeline" />
        <PipelineDiagram />

        <SectionLabel title="D — Feature Importance" />
        <FeatureImportanceSection />

        <SectionLabel title="E — Model Limitations" />
        <LimitationsSection />

      </div>
    </div>
  );
}
