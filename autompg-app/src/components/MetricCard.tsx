import type { ReactNode } from 'react';
import { TrendingUp } from 'lucide-react';

interface MetricCardProps {
  label: string;
  value: string | number | null;
  unit?: string;
  description?: string;
  icon?: ReactNode;
  highlight?: boolean;
  placeholder?: string;
}

export default function MetricCard({ label, value, unit, description, icon, highlight = false, placeholder = 'Awaiting trained model results' }: MetricCardProps) {
  const isReady = value !== null && value !== undefined;
  return (
    <div style={{
      padding: 20, borderRadius: 14, position: 'relative', overflow: 'hidden',
      background: highlight ? '#fff7ed' : '#fff',
      border: highlight ? '1px solid #fed7aa' : '1px solid #e5e7eb',
      boxShadow: highlight ? '0 0 16px rgba(249,115,22,0.1)' : '0 1px 6px rgba(0,0,0,0.05)',
    }}>
      {highlight && <div style={{ position: 'absolute', top: 0, right: 0, width: 60, height: 60, borderRadius: '50%', background: 'rgba(249,115,22,0.08)', transform: 'translate(30%,-30%)' }} />}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontSize: 10, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>{label}</p>
          {isReady ? (
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span style={{ fontSize: 28, fontWeight: 900, color: '#111827', fontFamily: 'Manrope,Inter,system-ui', letterSpacing: '-0.02em' }}>
                {typeof value === 'number' ? value.toFixed(4) : value}
              </span>
              {unit && <span style={{ fontSize: 13, color: '#9ca3af', fontWeight: 500 }}>{unit}</span>}
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#d97706' }} className="animate-pulse-slow" />
              <span style={{ fontSize: 13, color: '#d97706', fontStyle: 'italic' }}>{placeholder}</span>
            </div>
          )}
          {description && <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 8, lineHeight: 1.5 }}>{description}</p>}
        </div>
        {icon && (
          <div style={{ width: 36, height: 36, borderRadius: 10, background: '#fff7ed', border: '1px solid #fed7aa', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f97316', flexShrink: 0 }}>
            {icon}
          </div>
        )}
      </div>
    </div>
  );
}

interface ModelMetricsBannerProps { mae: number | null; rmse: number | null; r2: number | null; }

export function ModelMetricsBanner({ mae, rmse, r2 }: ModelMetricsBannerProps) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 12 }} className="sm:grid-cols-3">
      <MetricCard label="MAE" value={mae} description="Mean Absolute Error — average prediction error magnitude" icon={<TrendingUp style={{ width: 18, height: 18 }} />} />
      <MetricCard label="RMSE" value={rmse} description="Root Mean Squared Error — penalises large errors more heavily" icon={<TrendingUp style={{ width: 18, height: 18 }} />} />
      <MetricCard label="R² Score" value={r2} description="Coefficient of determination — proportion of variance explained" icon={<TrendingUp style={{ width: 18, height: 18 }} />} highlight={r2 !== null && r2 > 0.9} />
    </div>
  );
}
