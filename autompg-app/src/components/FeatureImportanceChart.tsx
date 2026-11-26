import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import type { FeatureImportanceItem } from '../types';
import ChartCard from './ChartCard';

interface Props { data: FeatureImportanceItem[] }

const COLORS = ['#f97316', '#7c3aed', '#0d9488', '#d97706'];

function CustomTooltip({ active, payload }: { active?: boolean; payload?: { payload: FeatureImportanceItem }[] }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 10, padding: '10px 14px', fontSize: 12, boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
      <p style={{ fontWeight: 700, color: '#111827', marginBottom: 4 }}>{item.displayName}</p>
      <p style={{ color: '#f97316', marginBottom: 4 }}>Importance: <strong>{(item.importance * 100).toFixed(1)}%</strong></p>
      <p style={{ fontSize: 11, color: '#9ca3af', lineHeight: 1.5 }}>{item.description}</p>
    </div>
  );
}

export default function FeatureImportanceChart({ data }: Props) {
  const sorted = [...data].sort((a, b) => b.importance - a.importance);
  return (
    <ChartCard title="Feature Importance" description="Relative contribution of each input feature to the model's predictions"
      note="Values are illustrative placeholders. Replace with model.feature_importances_ from your trained pipeline." badge="Illustrative">
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={sorted} layout="vertical" margin={{ top: 4, right: 48, bottom: 4, left: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" horizontal={false} />
          <XAxis type="number" domain={[0, 0.5]} tickFormatter={v => `${(v * 100).toFixed(0)}%`} tick={{ fill: '#9ca3af', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="displayName" tick={{ fill: '#6b7280', fontSize: 12 }} axisLine={false} tickLine={false} width={170} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(249,115,22,0.04)' }} />
          <Bar dataKey="importance" radius={[0, 6, 6, 0]} maxBarSize={28}>
            {sorted.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 12 }}>
        {sorted.map((item, i) => (
          <div key={item.feature} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 10, height: 10, borderRadius: 2, background: COLORS[i % COLORS.length], flexShrink: 0 }} />
            <span style={{ fontSize: 12, color: '#6b7280', flex: 1 }}>{item.displayName}</span>
            <span style={{ fontSize: 11, color: '#9ca3af', fontFamily: 'ui-monospace,monospace' }}>{(item.importance * 100).toFixed(0)}%</span>
          </div>
        ))}
      </div>
    </ChartCard>
  );
}
