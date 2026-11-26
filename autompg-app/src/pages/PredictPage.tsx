import { Link } from 'react-router-dom';
import { ArrowLeft, Gauge } from 'lucide-react';
import PredictionForm from '../components/PredictionForm';
import PredictionResult from '../components/PredictionResult';
import { usePrediction } from '../hooks/usePrediction';

export default function PredictPage() {
  const { state, predict, reset } = usePrediction();

  return (
    <div style={{ background: '#fafafa', minHeight: '100vh', paddingTop: 72, paddingBottom: 60, position: 'relative' }}>
      {/* Subtle car image strip at top */}
      <div style={{
        position: 'absolute', top: 60, left: 0, right: 0, height: 180,
        backgroundImage: 'url(https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1600&q=70&auto=format&fit=crop)',
        backgroundSize: 'cover', backgroundPosition: 'center 60%',
        opacity: 0.07,
        zIndex: 0,
      }}/>
      <div className="page-container" style={{ position: 'relative', zIndex: 1 }}>

        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#9ca3af', textDecoration: 'none', marginBottom: 24 }}>
          <ArrowLeft style={{ width: 15, height: 15 }}/> Home
        </Link>

        <div style={{ marginBottom: 28 }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: '#f97316', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>Fuel Consumption Prediction</p>
          <h1 style={{ fontSize: 'clamp(1.4rem,2.5vw,1.9rem)', fontWeight: 900, color: '#111827', fontFamily: 'Manrope,Inter,system-ui', letterSpacing: '-0.02em', margin: 0 }}>
            Enter vehicle specifications
          </h1>
          <p style={{ fontSize: 13, color: '#6b7280', marginTop: 6, maxWidth: 480, lineHeight: 1.7 }}>
            The form posts to the FastAPI backend which runs the trained Random Forest pipeline. If the model file is absent, the backend returns a physics-based demo estimate.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 20, alignItems: 'start' }} className="lg:grid-cols-2">

          {/* Form */}
          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: 28, boxShadow: '0 1px 8px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
              <span style={{ width: 22, height: 22, borderRadius: 6, background: '#fff7ed', border: '1px solid #fed7aa', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: '#f97316' }}>1</span>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>Vehicle Specifications</span>
            </div>
            <PredictionForm onSubmit={predict} isLoading={state.status === 'loading'} />
          </div>

          {/* Result */}
          <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: 28, boxShadow: '0 1px 8px rgba(0,0,0,0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
              <span style={{ width: 22, height: 22, borderRadius: 6, background: '#f0fdfa', border: '1px solid #99f6e4', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: '#0d9488' }}>2</span>
              <span style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>Prediction Result</span>
            </div>
            <PredictionResult state={state} onReset={reset} />
          </div>
        </div>

        {/* Model info row */}
        <div style={{ marginTop: 16, padding: '12px 20px', borderRadius: 12, background: '#fff', border: '1px solid #f3f4f6', display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Gauge style={{ width: 15, height: 15, color: '#f97316' }}/>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>Random Forest Regressor</span>
          </div>
          {[{ label: 'R²', val: '0.9117' }, { label: 'MAE', val: '0.3355' }, { label: 'RMSE', val: '0.5243' }].map(m => (
            <div key={m.label} style={{ display: 'flex', gap: 6, fontSize: 13 }}>
              <span style={{ color: '#9ca3af' }}>{m.label}</span>
              <span style={{ fontWeight: 700, color: '#111827' }}>{m.val}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
