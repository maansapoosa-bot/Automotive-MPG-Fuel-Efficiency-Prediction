import type { ReactNode } from 'react';
import { Info } from 'lucide-react';

interface ChartCardProps {
  title: string; description?: string; note?: string;
  children: ReactNode; className?: string; badge?: string;
}

export default function ChartCard({ title, description, note, children, className = '', badge }: ChartCardProps) {
  return (
    <div className={className} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 14, overflow: 'hidden', boxShadow: '0 1px 6px rgba(0,0,0,0.05)' }}>
      <div style={{ height: 3, background: 'linear-gradient(90deg,#f97316,rgba(249,115,22,0.2))' }} />
      <div style={{ padding: '16px 20px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4, gap: 8 }}>
          <h3 style={{ fontSize: 13, fontWeight: 700, color: '#111827', fontFamily: 'Manrope,Inter,system-ui', margin: 0 }}>{title}</h3>
          {badge && <span style={{ fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20, background: '#fff7ed', border: '1px solid #fed7aa', color: '#c2410c', flexShrink: 0 }}>{badge}</span>}
        </div>
        {description && <p style={{ fontSize: 11, color: '#9ca3af', lineHeight: 1.5, margin: 0 }}>{description}</p>}
      </div>
      <div style={{ padding: '10px 12px 12px' }}>{children}</div>
      {note && (
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, padding: '8px 20px', background: '#fffbf5', borderTop: '1px solid rgba(254,215,170,0.4)' }}>
          <Info style={{ width: 11, height: 11, color: '#f97316', flexShrink: 0, marginTop: 1 }} />
          <p style={{ fontSize: 10, color: '#9ca3af', lineHeight: 1.5, margin: 0 }}>{note}</p>
        </div>
      )}
    </div>
  );
}
