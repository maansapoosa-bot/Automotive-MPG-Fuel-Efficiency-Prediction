import { Link } from 'react-router-dom';
import { Gauge, Github, ExternalLink } from 'lucide-react';

const NAV = [
  { label: 'Home', to: '/' }, { label: 'Predict', to: '/predict' },
  { label: 'Analytics', to: '/analytics' }, { label: 'Model Performance', to: '/model' }, { label: 'About', to: '/about' },
];

const STACK = ['React', 'TypeScript', 'FastAPI', 'scikit-learn', 'Tailwind CSS', 'Recharts'];

export default function Footer() {
  return (
    <footer style={{ borderTop: '1px solid #e8eaed', background: '#ffffff', marginTop: 0 }}>
      <div className="page-container" style={{ paddingTop: 40, paddingBottom: 40 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 32 }} className="md:grid-cols-3">

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg,#f97316,#dc2626)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Gauge style={{ width: 13, height: 13, color: '#fff' }} strokeWidth={2.5}/>
              </div>
              <span style={{ fontFamily: 'Manrope,Inter,system-ui', fontWeight: 800, fontSize: 15, color: '#111827' }}>
                Auto<span style={{ color: '#f97316' }}>MPG</span>
              </span>
            </div>
            <p style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.7, maxWidth: 240 }}>
              An end-to-end machine learning project predicting automotive fuel consumption from vehicle specifications.
            </p>
            <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 8 }}>Predictions are estimates — not certified values.</p>
          </div>

          <div>
            <h3 style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>Navigation</h3>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {NAV.map(link => (
                <li key={link.to}>
                  <Link to={link.to} style={{ fontSize: 13, color: '#6b7280', textDecoration: 'none' }}
                    onMouseEnter={e => ((e.currentTarget as HTMLAnchorElement).style.color = '#f97316')}
                    onMouseLeave={e => ((e.currentTarget as HTMLAnchorElement).style.color = '#6b7280')}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 style={{ fontSize: 11, fontWeight: 700, color: '#6b7280', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>Built With</h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {STACK.map(t => (
                <span key={t} style={{ fontSize: 12, padding: '3px 10px', borderRadius: 20, background: '#fff7ed', border: '1px solid #fed7aa', color: '#c2410c', fontWeight: 600 }}>{t}</span>
              ))}
            </div>
            <div style={{ marginTop: 20 }}>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#6b7280', textDecoration: 'none' }}>
                <Github style={{ width: 14, height: 14 }}/> View on GitHub <ExternalLink style={{ width: 11, height: 11 }}/>
              </a>
            </div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid #e8eaed', marginTop: 32, paddingTop: 20, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 }}>
          <p style={{ fontSize: 12, color: '#9ca3af' }}>© {new Date().getFullYear()} AutoMPG — Data Science Portfolio Project</p>
          <p style={{ fontSize: 12, color: '#d1d5db' }}>Random Forest Regressor · R² 0.9117 · MAE 0.336</p>
        </div>
      </div>
    </footer>
  );
}
