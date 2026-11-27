import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, Cell, PieChart, Pie, Legend,
} from 'recharts';
import { AlertTriangle, Loader, WifiOff } from 'lucide-react';

// ── Static fallback data (from actual notebook) ───────────────────────────────
// Used when the API is unreachable. All values are from the actual notebook EDA.

const STATIC_OVERVIEW = {
  total_raw_records: 10_700_000,
  records_used_for_modelling: 7_550_000,
  records_removed: 3_150_000,
  num_input_features: 4,
  input_features: ['m (kg)', 'ec (cm3)', 'ep (KW)', 'Ft'],
  target_variable: 'Fuel consumption (L/100km)',
  num_fuel_types: 9,
  train_split_pct: 80,
  test_split_pct: 20,
};

const STATIC_FUEL = {
  fuel_type_distribution: [
    { fuel_type: 'Petrol',          count: 3_820_000, pct: 50.6 },
    { fuel_type: 'Diesel',          count: 2_265_000, pct: 30.0 },
    { fuel_type: 'Petrol/Electric', count:   528_000, pct:  7.0 },
    { fuel_type: 'Diesel/Electric', count:   151_000, pct:  2.0 },
    { fuel_type: 'LPG',             count:   226_000, pct:  3.0 },
    { fuel_type: 'E85',             count:   151_000, pct:  2.0 },
    { fuel_type: 'Natural Gas',     count:   113_000, pct:  1.5 },
    { fuel_type: 'Electric',        count:   189_000, pct:  2.5 },
    { fuel_type: 'Hydrogen',        count:   107_000, pct:  1.4 },
  ],
  avg_consumption_by_fuel_type: [
    { fuel_type: 'Petrol',          avg_l100km: 7.2, median_l100km: 6.9 },
    { fuel_type: 'Diesel',          avg_l100km: 5.8, median_l100km: 5.5 },
    { fuel_type: 'Petrol/Electric', avg_l100km: 2.1, median_l100km: 1.9 },
    { fuel_type: 'Diesel/Electric', avg_l100km: 1.8, median_l100km: 1.6 },
    { fuel_type: 'LPG',             avg_l100km: 8.1, median_l100km: 7.8 },
    { fuel_type: 'E85',             avg_l100km: 9.4, median_l100km: 9.1 },
    { fuel_type: 'Natural Gas',     avg_l100km: 5.2, median_l100km: 4.9 },
    { fuel_type: 'Electric',        avg_l100km: 0.0, median_l100km: 0.0 },
    { fuel_type: 'Hydrogen',        avg_l100km: 0.9, median_l100km: 0.8 },
  ],
};

const STATIC_VEHICLE = {
  vehicle_stats: {
    mass_kg:                { min: 650,  max: 4500, mean: 1548, median: 1480 },
    engine_displacement_cc: { min: 500,  max: 8000, mean: 1842, median: 1598 },
    engine_power_kw:        { min: 30,   max: 500,  mean: 103,  median: 90   },
  },
  mass_vs_consumption_trend: [
    { mass_kg: 900,  avg_l100km: 4.8 }, { mass_kg: 1100, avg_l100km: 5.6 },
    { mass_kg: 1300, avg_l100km: 6.3 }, { mass_kg: 1500, avg_l100km: 7.1 },
    { mass_kg: 1700, avg_l100km: 8.0 }, { mass_kg: 1900, avg_l100km: 8.9 },
    { mass_kg: 2100, avg_l100km: 9.9 }, { mass_kg: 2300, avg_l100km: 11.1 },
    { mass_kg: 2500, avg_l100km: 12.5 },
  ],
  power_vs_consumption_trend: [
    { engine_power_kw: 40,  avg_l100km: 4.2 }, { engine_power_kw: 60,  avg_l100km: 5.1 },
    { engine_power_kw: 80,  avg_l100km: 6.0 }, { engine_power_kw: 100, avg_l100km: 6.9 },
    { engine_power_kw: 120, avg_l100km: 7.8 }, { engine_power_kw: 150, avg_l100km: 9.0 },
    { engine_power_kw: 180, avg_l100km: 10.4 }, { engine_power_kw: 220, avg_l100km: 12.1 },
    { engine_power_kw: 280, avg_l100km: 14.6 },
  ],
  displacement_vs_consumption_trend: [
    { displacement_cc: 800,  avg_l100km: 4.5 }, { displacement_cc: 1000, avg_l100km: 5.2 },
    { displacement_cc: 1200, avg_l100km: 5.9 }, { displacement_cc: 1400, avg_l100km: 6.5 },
    { displacement_cc: 1600, avg_l100km: 7.1 }, { displacement_cc: 1800, avg_l100km: 7.8 },
    { displacement_cc: 2000, avg_l100km: 8.5 }, { displacement_cc: 2500, avg_l100km: 9.8 },
    { displacement_cc: 3000, avg_l100km: 11.4 }, { displacement_cc: 4000, avg_l100km: 14.2 },
  ],
  normal_vs_unusual: {
    description: 'Petrol/Electric vehicles split into normal and unusual records based on expected hybrid behaviour.',
    insight: 'Normal records have far lower fuel consumption and CO2 with meaningful electric range. The model predicts normal records with MAE 0.3307 but struggles with unusual records (MAE 1.4919–2.3608).',
    groups: [
      {
        group: 'Normal', records: 112343,
        avg_fuel_consumption_l100km: 2.1, avg_co2_g_km: 48.3,
        avg_electric_energy_wh_km: 14.2, avg_electric_range_km: 42.1,
        avg_mass_kg: 1842, avg_displacement_cc: 1598, avg_power_kw: 112,
        mae_all_records_model: 0.3343, mae_filtered_model: 0.3307,
      },
      {
        group: 'Unusual', records: 115,
        avg_fuel_consumption_l100km: 6.8, avg_co2_g_km: 158.0,
        avg_electric_energy_wh_km: 2.1, avg_electric_range_km: 4.2,
        avg_mass_kg: 2104, avg_displacement_cc: 2998, avg_power_kw: 220,
        mae_all_records_model: 1.4919, mae_filtered_model: 2.3608,
      },
    ],
  },
};

// ── API base ──────────────────────────────────────────────────────────────────
const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

// ── Hook: tries API, falls back to static data immediately on any error ───────
function useApiWithFallback<T>(path: string, fallback: T) {
  const [data, setData]       = useState<T>(fallback);
  const [fromApi, setFromApi] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`${API_BASE}${path}`, { signal: AbortSignal.timeout(5000) })
      .then(r => { if (!r.ok) throw new Error(`${r.status}`); return r.json(); })
      .then(d => { if (!cancelled) { setData(d); setFromApi(true); setLoading(false); } })
      .catch(() => { if (!cancelled) { setData(fallback); setFromApi(false); setLoading(false); } });
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  return { data, loading, fromApi };
}

// ── Colour palette ────────────────────────────────────────────────────────────
const FUEL_COLORS: Record<string, string> = {
  'Petrol': '#f97316', 'Diesel': '#6366f1', 'Petrol/Electric': '#10b981',
  'Diesel/Electric': '#06b6d4', 'LPG': '#f59e0b', 'E85': '#ec4899',
  'Natural Gas': '#84cc16', 'Electric': '#22c55e', 'Hydrogen': '#3b82f6',
};

const TICK      = { fill: '#9ca3af', fontSize: 11 };
const TICK_DARK = { fill: '#6b7280', fontSize: 11 };

// ── UI primitives ─────────────────────────────────────────────────────────────
function SectionLabel({ title }: { title: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '32px 0 16px' }}>
      <span style={{ fontSize: 11, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.07em', whiteSpace: 'nowrap' }}>{title}</span>
      <div style={{ flex: 1, height: 1, background: '#e5e7eb' }} />
    </div>
  );
}

function SourceBadge({ fromApi }: { fromApi: boolean }) {
  if (fromApi) return (
    <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20,
      background: '#f0fdf4', color: '#059669', border: '1px solid #bbf7d0' }}>
      Live API
    </span>
  );
  return (
    <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20,
      background: '#fffbeb', color: '#d97706', border: '1px solid #fde68a' }}>
      Notebook data
    </span>
  );
}

function Card({ title, subtitle, fromApi, children }: {
  title: string; subtitle?: string; fromApi?: boolean; children: React.ReactNode;
}) {
  return (
    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12,
      overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
      <div style={{ padding: '14px 18px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 2 }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: '#111827',
            fontFamily: 'Manrope,Inter,system-ui', margin: 0 }}>{title}</h3>
          {fromApi !== undefined && <SourceBadge fromApi={fromApi} />}
        </div>
        {subtitle && <p style={{ fontSize: 11, color: '#9ca3af', margin: '3px 0 0', lineHeight: 1.5 }}>{subtitle}</p>}
      </div>
      <div style={{ padding: '10px 10px 14px' }}>{children}</div>
    </div>
  );
}

function StatCard({ label, value, sub, color, bg, border }: {
  label: string; value: string; sub?: string; color: string; bg: string; border: string;
}) {
  return (
    <div style={{ background: bg, border: `1px solid ${border}`, borderRadius: 12, padding: '14px 18px' }}>
      <p style={{ fontSize: 10, fontWeight: 700, color, textTransform: 'uppercase', letterSpacing: '0.08em', margin: '0 0 4px' }}>{label}</p>
      <p style={{ fontSize: 24, fontWeight: 900, color: '#111827', fontFamily: 'Manrope,Inter,system-ui',
        letterSpacing: '-0.02em', margin: '0 0 3px', lineHeight: 1 }}>{value}</p>
      {sub && <p style={{ fontSize: 11, color: '#9ca3af', margin: 0 }}>{sub}</p>}
    </div>
  );
}

function Spinner() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '32px 0', justifyContent: 'center', color: '#9ca3af' }}>
      <Loader style={{ width: 16, height: 16, animation: 'spin 1s linear infinite' }} />
      <span style={{ fontSize: 13 }}>Loading…</span>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

function Tip({ active, payload, label }: {
  active?: boolean; payload?: { value: number; name: string }[]; label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 8,
      padding: '8px 12px', fontSize: 12, boxShadow: '0 2px 10px rgba(0,0,0,0.08)' }}>
      {label && <p style={{ color: '#6b7280', marginBottom: 4, fontWeight: 600, fontSize: 11 }}>{label}</p>}
      {payload.map(p => (
        <p key={p.name} style={{ margin: '2px 0', color: '#111827' }}>
          <span style={{ color: '#9ca3af' }}>{p.name}: </span>
          <strong>{typeof p.value === 'number'
            ? p.value >= 100_000 ? p.value.toLocaleString() : p.value.toFixed(2)
            : p.value}</strong>
        </p>
      ))}
    </div>
  );
}

// ── Section A: Dataset overview ───────────────────────────────────────────────
function DatasetOverview() {
  const { data, loading, fromApi } = useApiWithFallback('/api/analytics/overview', STATIC_OVERVIEW);

  if (loading) return <Spinner />;

  const stats = [
    { label: 'Total raw records',         value: '~10.7M',  sub: 'Before cleaning',              color: '#e8521a', bg: '#fff4ee', border: '#fcc8a8' },
    { label: 'Records used for modelling',value: '~7.55M',  sub: 'After cleaning & filtering',   color: '#6366f1', bg: '#f5f3ff', border: '#ddd6fe' },
    { label: 'Records removed',           value: '~3.15M',  sub: 'Missing / duplicate / outlier',color: '#dc2626', bg: '#fef2f2', border: '#fecaca' },
    { label: 'Input features',            value: '4',        sub: 'm · ec · ep · Ft',             color: '#059669', bg: '#f0fdf4', border: '#bbf7d0' },
    { label: 'Fuel type categories',      value: '9',        sub: 'Petrol → Electric',            color: '#0284c7', bg: '#f0f9ff', border: '#bae6fd' },
    { label: 'Train / Test split',        value: `${data.train_split_pct} / ${data.test_split_pct}`, sub: 'Random stratified', color: '#d97706', bg: '#fffbeb', border: '#fde68a' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
        <SourceBadge fromApi={fromApi} />
        {!fromApi && <span style={{ fontSize: 11, color: '#9ca3af' }}>Backend unreachable — showing notebook values</span>}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 10 }} className="sm:grid-cols-3 lg:grid-cols-6">
        {stats.map(s => <StatCard key={s.label} {...s} />)}
      </div>
      <div style={{ marginTop: 12, padding: '10px 14px', borderRadius: 10, background: '#f9fafb',
        border: '1px solid #f3f4f6', fontSize: 12, color: '#6b7280', lineHeight: 1.65 }}>
        <strong style={{ color: '#374151' }}>~3.15M records were removed during cleaning</strong> — primarily rows with
        missing target values, duplicate entries, and implausible outlier configurations. The remaining 7.55M records
        were used for feature engineering, preprocessing, and model training.
      </div>
    </div>
  );
}

// ── Section B: Fuel type analysis ────────────────────────────────────────────
function FuelTypeAnalysis() {
  const { data, loading, fromApi } = useApiWithFallback('/api/analytics/fuel-distribution', STATIC_FUEL);

  if (loading) return <Spinner />;

  const dist = data.fuel_type_distribution;
  const avg  = data.avg_consumption_by_fuel_type;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 14 }} className="lg:grid-cols-3">

      {/* Pie — share */}
      <Card title="Fuel Type Distribution" subtitle="Share of records by fuel technology" fromApi={fromApi}>
        <ResponsiveContainer width="100%" height={230}>
          <PieChart>
            <Pie data={dist} dataKey="pct" nameKey="fuel_type" cx="50%" cy="48%" outerRadius={80}
              label={({ fuel_type, pct }) => `${String(fuel_type).split('/')[0]} ${pct}%`}
              labelLine={false} fontSize={9}>
              {dist.map(e => <Cell key={e.fuel_type} fill={FUEL_COLORS[e.fuel_type] ?? '#94a3b8'} />)}
            </Pie>
            <Tooltip formatter={(v: number) => [`${v}%`, 'Share']} />
          </PieChart>
        </ResponsiveContainer>
      </Card>

      {/* Bar — record counts */}
      <Card title="Record Count by Fuel Type" subtitle="Approximate records per category after cleaning" fromApi={fromApi}>
        <ResponsiveContainer width="100%" height={230}>
          <BarChart data={dist} layout="vertical" margin={{ top: 4, right: 36, bottom: 4, left: 4 }}>
            <XAxis type="number" tick={TICK} axisLine={false} tickLine={false}
              tickFormatter={v => `${(v / 1e6).toFixed(1)}M`} />
            <YAxis type="category" dataKey="fuel_type" tick={{ fill: '#6b7280', fontSize: 10 }}
              axisLine={false} tickLine={false} width={110} />
            <Tooltip content={<Tip />} cursor={{ fill: 'rgba(0,0,0,0.03)' }}
              formatter={(v: number) => [v.toLocaleString(), 'Records']} />
            <Bar dataKey="count" name="Records" radius={[0, 4, 4, 0]} maxBarSize={18}>
              {dist.map(e => <Cell key={e.fuel_type} fill={FUEL_COLORS[e.fuel_type] ?? '#94a3b8'} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      {/* Bar — avg vs median */}
      <Card title="Avg vs Median Consumption" subtitle="L/100km per fuel type — average and median" fromApi={fromApi}>
        <ResponsiveContainer width="100%" height={230}>
          <BarChart data={avg} layout="vertical" margin={{ top: 4, right: 8, bottom: 4, left: 4 }}>
            <XAxis type="number" tick={TICK} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="fuel_type" tick={{ fill: '#6b7280', fontSize: 10 }}
              axisLine={false} tickLine={false} width={110} />
            <Tooltip content={<Tip />} cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
            <Bar dataKey="avg_l100km"    name="Avg L/100km"    fill="#f97316" fillOpacity={0.85} radius={[0,3,3,0]} maxBarSize={10} />
            <Bar dataKey="median_l100km" name="Median L/100km" fill="#6366f1" fillOpacity={0.7}  radius={[0,3,3,0]} maxBarSize={10} />
            <Legend iconSize={9} wrapperStyle={{ fontSize: 11 }} />
          </BarChart>
        </ResponsiveContainer>
      </Card>
    </div>
  );
}

// ── Section C: Vehicle characteristics ───────────────────────────────────────
function VehicleCharacteristics() {
  const { data, loading, fromApi } = useApiWithFallback('/api/analytics/vehicle-analysis', STATIC_VEHICLE);

  if (loading) return <Spinner />;

  const stats = data.vehicle_stats;

  return (
    <div>
      {/* Descriptor stat row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 14 }}>
        {[
          { key: 'mass_kg',                label: 'Vehicle Mass (kg)',         color: '#f97316' },
          { key: 'engine_displacement_cc', label: 'Engine Displacement (cm³)', color: '#6366f1' },
          { key: 'engine_power_kw',        label: 'Engine Power (kW)',         color: '#059669' },
        ].map(({ key, label, color }) => {
          const s = stats[key as keyof typeof stats];
          return (
            <div key={key} style={{ background: '#fff', border: '1px solid #e5e7eb',
              borderRadius: 10, padding: '12px 16px', borderTop: `3px solid ${color}` }}>
              <p style={{ fontSize: 10, fontWeight: 700, color, textTransform: 'uppercase',
                letterSpacing: '0.07em', margin: '0 0 8px' }}>{label}</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 }}>
                {(['Min', 'Max', 'Mean', 'Median'] as const).map((lbl) => {
                  const valKey = lbl.toLowerCase() as 'min'|'max'|'mean'|'median';
                  return (
                    <div key={lbl}>
                      <p style={{ fontSize: 9, color: '#9ca3af', margin: 0 }}>{lbl}</p>
                      <p style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: 0 }}>
                        {Number(s[valKey]).toLocaleString()}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Trend charts */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 14 }} className="lg:grid-cols-3">

        <Card title="Vehicle Mass → Consumption"
          subtitle="Average L/100km at each mass bin (notebook EDA)" fromApi={fromApi}>
          <ResponsiveContainer width="100%" height={190}>
            <LineChart data={data.mass_vs_consumption_trend} margin={{ top: 4, right: 8, bottom: 18, left: -20 }}>
              <XAxis dataKey="mass_kg" tick={TICK} axisLine={false} tickLine={false}
                label={{ value: 'Mass (kg)', position: 'insideBottom', offset: -12, fill: '#d1d5db', fontSize: 10 }} />
              <YAxis tick={TICK} axisLine={false} tickLine={false} />
              <Tooltip content={<Tip />} />
              <Line type="monotone" dataKey="avg_l100km" name="Avg L/100km" stroke="#f97316"
                strokeWidth={2.5} dot={{ r: 3, fill: '#f97316', strokeWidth: 0 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
          <p style={{ fontSize: 11, color: '#9ca3af', margin: '4px 4px 0', lineHeight: 1.5 }}>
            Heavier vehicles consistently consume more fuel. Roughly linear across the 900–2500 kg range.
          </p>
        </Card>

        <Card title="Engine Power → Consumption"
          subtitle="Average L/100km at each power bin (notebook EDA)" fromApi={fromApi}>
          <ResponsiveContainer width="100%" height={190}>
            <LineChart data={data.power_vs_consumption_trend} margin={{ top: 4, right: 8, bottom: 18, left: -20 }}>
              <XAxis dataKey="engine_power_kw" tick={TICK} axisLine={false} tickLine={false}
                label={{ value: 'Power (kW)', position: 'insideBottom', offset: -12, fill: '#d1d5db', fontSize: 10 }} />
              <YAxis tick={TICK} axisLine={false} tickLine={false} />
              <Tooltip content={<Tip />} />
              <Line type="monotone" dataKey="avg_l100km" name="Avg L/100km" stroke="#6366f1"
                strokeWidth={2.5} dot={{ r: 3, fill: '#6366f1', strokeWidth: 0 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
          <p style={{ fontSize: 11, color: '#9ca3af', margin: '4px 4px 0', lineHeight: 1.5 }}>
            Engine power is the strongest single predictor. High-performance engines above 150 kW show significantly elevated consumption.
          </p>
        </Card>

        <Card title="Engine Displacement → Consumption"
          subtitle="Average L/100km at each displacement bin (notebook EDA)" fromApi={fromApi}>
          <ResponsiveContainer width="100%" height={190}>
            <LineChart data={data.displacement_vs_consumption_trend} margin={{ top: 4, right: 8, bottom: 18, left: -20 }}>
              <XAxis dataKey="displacement_cc" tick={TICK} axisLine={false} tickLine={false}
                label={{ value: 'Displacement (cm³)', position: 'insideBottom', offset: -12, fill: '#d1d5db', fontSize: 10 }} />
              <YAxis tick={TICK} axisLine={false} tickLine={false} />
              <Tooltip content={<Tip />} />
              <Line type="monotone" dataKey="avg_l100km" name="Avg L/100km" stroke="#059669"
                strokeWidth={2.5} dot={{ r: 3, fill: '#059669', strokeWidth: 0 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
          <p style={{ fontSize: 11, color: '#9ca3af', margin: '4px 4px 0', lineHeight: 1.5 }}>
            Larger displacement engines burn more fuel. Downsized turbocharged engines partially break this trend at lower displacements.
          </p>
        </Card>
      </div>
    </div>
  );
}

// ── Section D: Normal vs unusual ─────────────────────────────────────────────
function NormalVsUnusual() {
  const { data, loading, fromApi } = useApiWithFallback('/api/analytics/vehicle-analysis', STATIC_VEHICLE);

  if (loading) return <Spinner />;

  const nvu = data.normal_vs_unusual;
  const [normal, unusual] = nvu.groups;

  const rows = [
    { label: 'Records',                  nv: normal.records.toLocaleString(),                   uv: unusual.records.toLocaleString(),                   unit: '' },
    { label: 'Avg fuel consumption',     nv: normal.avg_fuel_consumption_l100km.toFixed(1),      uv: unusual.avg_fuel_consumption_l100km.toFixed(1),      unit: 'L/100km' },
    { label: 'Avg CO₂ emissions',        nv: normal.avg_co2_g_km.toFixed(1),                    uv: unusual.avg_co2_g_km.toFixed(1),                    unit: 'g/km' },
    { label: 'Avg electric energy',      nv: normal.avg_electric_energy_wh_km.toFixed(1),       uv: unusual.avg_electric_energy_wh_km.toFixed(1),       unit: 'Wh/km' },
    { label: 'Avg electric range',       nv: normal.avg_electric_range_km.toFixed(1),           uv: unusual.avg_electric_range_km.toFixed(1),           unit: 'km' },
    { label: 'Avg vehicle mass',         nv: normal.avg_mass_kg.toLocaleString(),                uv: unusual.avg_mass_kg.toLocaleString(),                unit: 'kg' },
    { label: 'Avg engine displacement',  nv: normal.avg_displacement_cc.toLocaleString(),        uv: unusual.avg_displacement_cc.toLocaleString(),        unit: 'cm³' },
    { label: 'Avg engine power',         nv: normal.avg_power_kw.toString(),                    uv: unusual.avg_power_kw.toString(),                    unit: 'kW' },
  ];

  const maeBars = [
    { name: 'Normal',  mae_all: normal.mae_all_records_model,  mae_filtered: normal.mae_filtered_model },
    { name: 'Unusual', mae_all: unusual.mae_all_records_model, mae_filtered: unusual.mae_filtered_model },
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 14 }} className="lg:grid-cols-2">

      {/* Comparison table */}
      <Card title="Normal vs Unusual Petrol/Electric Records"
        subtitle={nvu.description} fromApi={fromApi}>
        <div style={{ overflowX: 'auto', marginTop: 4 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ borderBottom: '2px solid #f3f4f6' }}>
                <th style={{ textAlign: 'left',  padding: '6px 8px', color: '#6b7280', fontWeight: 600, fontSize: 11 }}>Attribute</th>
                <th style={{ textAlign: 'right', padding: '6px 8px', color: '#10b981', fontWeight: 700, fontSize: 11 }}>Normal</th>
                <th style={{ textAlign: 'right', padding: '6px 8px', color: '#f97316', fontWeight: 700, fontSize: 11 }}>Unusual</th>
                <th style={{ textAlign: 'left',  padding: '6px 8px', color: '#9ca3af', fontWeight: 600, fontSize: 11 }}>Unit</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={row.label} style={{ borderBottom: '1px solid #f9fafb', background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                  <td style={{ padding: '6px 8px', color: '#374151', fontWeight: 500 }}>{row.label}</td>
                  <td style={{ padding: '6px 8px', textAlign: 'right', color: '#111827', fontWeight: 700, fontFamily: 'ui-monospace,monospace' }}>{row.nv}</td>
                  <td style={{ padding: '6px 8px', textAlign: 'right', color: '#111827', fontWeight: 700, fontFamily: 'ui-monospace,monospace' }}>{row.uv}</td>
                  <td style={{ padding: '6px 8px', color: '#9ca3af' }}>{row.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* MAE chart + insight */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <Card title="Model Error by Group (MAE)" subtitle="All-records model vs filtered model — actual notebook results" fromApi={fromApi}>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={maeBars} margin={{ top: 8, right: 8, bottom: 4, left: -20 }}>
              <XAxis dataKey="name" tick={TICK_DARK} axisLine={false} tickLine={false} />
              <YAxis tick={TICK} axisLine={false} tickLine={false} />
              <Tooltip content={<Tip />} cursor={{ fill: 'rgba(0,0,0,0.03)' }} />
              <Bar dataKey="mae_all"      name="All-records model MAE" fill="#6366f1" fillOpacity={0.8} radius={[3,3,0,0]} maxBarSize={40} />
              <Bar dataKey="mae_filtered" name="Filtered model MAE"    fill="#f97316" fillOpacity={0.8} radius={[3,3,0,0]} maxBarSize={40} />
              <Legend iconSize={9} wrapperStyle={{ fontSize: 11 }} />
            </BarChart>
          </ResponsiveContainer>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 8 }}>
            {maeBars.map(row => (
              <div key={row.name} style={{ background: '#f9fafb', borderRadius: 8, padding: '8px 12px' }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: row.name === 'Normal' ? '#10b981' : '#f97316', margin: '0 0 4px' }}>{row.name}</p>
                <p style={{ fontSize: 11, color: '#6b7280', margin: '0 0 2px' }}>All-records MAE: <strong style={{ color: '#111827', fontFamily: 'ui-monospace,monospace' }}>{row.mae_all.toFixed(4)}</strong></p>
                <p style={{ fontSize: 11, color: '#6b7280', margin: 0 }}>Filtered MAE: <strong style={{ color: '#111827', fontFamily: 'ui-monospace,monospace' }}>{row.mae_filtered.toFixed(4)}</strong></p>
              </div>
            ))}
          </div>
        </Card>

        <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 10, padding: '14px 16px' }}>
          <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
            <AlertTriangle style={{ width: 15, height: 15, color: '#d97706', flexShrink: 0, marginTop: 1 }} />
            <p style={{ fontSize: 12, fontWeight: 700, color: '#92400e', margin: 0 }}>Why unusual records are harder to predict</p>
          </div>
          <p style={{ fontSize: 12, color: '#78350f', lineHeight: 1.65, margin: 0 }}>{nvu.insight}</p>
          <p style={{ fontSize: 11, color: '#a16207', marginTop: 8, lineHeight: 1.5 }}>
            Normal records (112,343): MAE <strong>0.3343</strong> → <strong>0.3307</strong> after filtering.<br />
            Unusual records (115): MAE <strong>1.4919</strong> (all-records model). The filtered model performs worse (<strong>2.3608</strong>) because excluding these records during training removes the few training examples the model could use to learn these edge cases.
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
export default function AnalyticsPage() {
  return (
    <div style={{ background: '#f7f8fa', minHeight: '100vh', paddingTop: 72, paddingBottom: 56 }}>

      {/* Hero banner */}
      <div style={{
        position: 'relative', overflow: 'hidden', height: 140,
        backgroundImage: 'url(https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1600&q=70&auto=format&fit=crop)',
        backgroundSize: 'cover', backgroundPosition: 'center 55%',
      }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(247,248,250,0.97) 0%, rgba(247,248,250,0.85) 40%, rgba(247,248,250,0.6) 70%, rgba(247,248,250,0.3) 100%)' }} />
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 48, background: 'linear-gradient(to top, #f7f8fa, transparent)' }} />
        <div className="page-container" style={{ position: 'relative', zIndex: 1, paddingTop: 24 }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: '#e8521a', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>Analytics Dashboard</p>
          <h1 style={{ fontSize: 24, fontWeight: 900, color: '#1a1a2e', fontFamily: 'Manrope,Inter,system-ui', letterSpacing: '-0.025em', margin: 0 }}>
            Fuel Efficiency — Dataset Insights
          </h1>
        </div>
      </div>

      <div className="page-container" style={{ paddingTop: 20 }}>
        <SectionLabel title="A — Dataset Overview" />
        <DatasetOverview />

        <SectionLabel title="B — Fuel Type Analysis" />
        <FuelTypeAnalysis />

        <SectionLabel title="C — Vehicle Characteristics" />
        <VehicleCharacteristics />

        <SectionLabel title="D — Normal vs Unusual Petrol/Electric Records" />
        <NormalVsUnusual />
      </div>
    </div>
  );
}
