import { Trophy, Minus } from 'lucide-react';
import type { ModelComparisonRow } from '../types';

interface Props { rows: ModelComparisonRow[] }

function ValueCell({ value, isBest }: { value: number | null; isBest: boolean }) {
  if (value === null) {
    return <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 13, color: '#d1d5db', fontStyle: 'italic' }}><Minus style={{ width: 12, height: 12 }} />pending</span>;
  }
  return <span style={{ fontFamily: 'ui-monospace,monospace', fontSize: 13, color: isBest ? '#f97316' : '#6b7280', fontWeight: isBest ? 700 : 400 }}>{value.toFixed(4)}</span>;
}

export default function ModelComparisonTable({ rows }: Props) {
  return (
    <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 14, overflow: 'hidden', boxShadow: '0 1px 6px rgba(0,0,0,0.05)' }}>
      <div style={{ padding: '16px 20px', borderBottom: '1px solid #f3f4f6' }}>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: '#111827', margin: 0 }}>Model Comparison</h3>
        <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 4, margin: 0 }}>Only the Random Forest pipeline has been fully trained. Other rows are pending.</p>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #f3f4f6' }}>
              {['Model', 'MAE', 'RMSE', 'R²', 'Notes'].map((h, i) => (
                <th key={h} style={{ padding: '10px 16px', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#9ca3af', textAlign: i === 0 ? 'left' : i < 4 ? 'right' : 'left' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.modelName} style={{ borderBottom: '1px solid #f5f5f5', background: row.isBest ? '#fffbf5' : '#fff' }}>
                <td style={{ padding: '12px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {row.isBest && <Trophy style={{ width: 13, height: 13, color: '#f97316' }} />}
                    <span style={{ fontSize: 13, fontWeight: row.isBest ? 700 : 500, color: row.isBest ? '#111827' : '#6b7280' }}>{row.modelName}</span>
                  </div>
                </td>
                <td style={{ padding: '12px 16px', textAlign: 'right' }}><ValueCell value={row.mae} isBest={row.isBest} /></td>
                <td style={{ padding: '12px 16px', textAlign: 'right' }}><ValueCell value={row.rmse} isBest={row.isBest} /></td>
                <td style={{ padding: '12px 16px', textAlign: 'right' }}><ValueCell value={row.r2} isBest={row.isBest} /></td>
                <td style={{ padding: '12px 16px', fontSize: 12, color: '#9ca3af', maxWidth: 240 }} className="hidden lg:table-cell">{row.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
