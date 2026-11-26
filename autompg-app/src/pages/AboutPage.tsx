import { Database, Search, Wrench, BarChart2, Layers, Brain, CheckSquare, Rocket } from 'lucide-react';

const WORKFLOW = [
  { step: 1, icon: <Database className="w-5 h-5"/>, title: 'Data Collection', desc: 'Sourced a real-world automotive dataset containing vehicle specifications and measured fuel consumption figures across multiple fuel technologies and vehicle classes.' },
  { step: 2, icon: <Search className="w-5 h-5"/>, title: 'Data Understanding', desc: 'Examined feature distributions, identified target variable units, explored cardinality in categorical columns (Ft, Fm), and profiled missing values and outliers.' },
  { step: 3, icon: <Wrench className="w-5 h-5"/>, title: 'Data Cleaning', desc: 'Removed duplicates, handled missing values using median imputation for numerical features and most-frequent imputation for categoricals, and filtered implausible outliers.' },
  { step: 4, icon: <BarChart2 className="w-5 h-5"/>, title: 'Exploratory Data Analysis', desc: 'Investigated relationships between vehicle mass, engine displacement, engine power, fuel type, and fuel consumption using correlation analysis and grouped visualisations.' },
  { step: 5, icon: <Layers className="w-5 h-5"/>, title: 'Feature Engineering', desc: 'Selected the four most predictive features: m (kg), ec (cm³), ep (kW), and Ft. Applied one-hot encoding to the fuel type column via a scikit-learn Pipeline.' },
  { step: 6, icon: <Brain className="w-5 h-5"/>, title: 'Model Training', desc: 'Trained a Random Forest Regressor inside a scikit-learn Pipeline. The pipeline encapsulates all preprocessing steps, ensuring consistent transformation at inference time.' },
  { step: 7, icon: <CheckSquare className="w-5 h-5"/>, title: 'Model Evaluation', desc: 'Evaluated on a held-out test set. Achieved MAE 0.3355, RMSE 0.5243, and R² 0.9117 — indicating the model explains 91% of variance in fuel consumption.' },
  { step: 8, icon: <Rocket className="w-5 h-5"/>, title: 'Deployment', desc: 'Serialised the trained pipeline using joblib. Wrapped it in a FastAPI backend exposing a POST /predict endpoint. Frontend communicates via fetch with CORS enabled.' },
];

const STACK = [
  { category: 'Machine Learning', items: [{ n: 'scikit-learn', d: 'Pipeline, RandomForestRegressor, preprocessing' }, { n: 'Pandas', d: 'Data manipulation' }, { n: 'NumPy', d: 'Numerical operations' }, { n: 'Matplotlib / Seaborn', d: 'EDA visualisations' }] },
  { category: 'Backend', items: [{ n: 'FastAPI', d: 'REST API framework' }, { n: 'Uvicorn', d: 'ASGI server' }, { n: 'Pydantic', d: 'Request validation' }, { n: 'Joblib', d: 'Model serialisation' }] },
  { category: 'Frontend', items: [{ n: 'React 18', d: 'UI framework' }, { n: 'TypeScript', d: 'Type-safe development' }, { n: 'Tailwind CSS', d: 'Utility-first styling' }, { n: 'Recharts', d: 'Interactive charts' }, { n: 'React Router v6', d: 'Client-side routing' }] },
];

const ICON_COLORS = ['#f97316','#7c3aed','#0d9488','#d97706','#db2777','#2563eb','#16a34a','#dc2626'];

export default function AboutPage() {
  return (
    <div style={{ background: '#fafafa', minHeight: '100vh', paddingTop: 72, paddingBottom: 60 }}>

      {/* Hero banner */}
      <div style={{
        position: 'relative', overflow: 'hidden', height: 140,
        backgroundImage: 'url(https://images.unsplash.com/photo-1504222490345-c075b7764a93?w=1600&q=70&auto=format&fit=crop)',
        backgroundSize: 'cover', backgroundPosition: 'center',
      }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(250,250,250,0.97) 0%, rgba(250,250,250,0.82) 45%, rgba(250,250,250,0.5) 75%, rgba(250,250,250,0.3) 100%)' }}/>
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 48, background: 'linear-gradient(to top, #fafafa, transparent)' }}/>
        <div className="page-container" style={{ position: 'relative', zIndex: 1, paddingTop: 24 }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: '#e8521a', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>About</p>
          <h1 style={{ fontSize: 24, fontWeight: 900, color: '#1a1a2e', fontFamily: 'Manrope,Inter,system-ui', letterSpacing: '-0.025em', margin: 0 }}>
            About This Project
          </h1>
        </div>
      </div>

      <div className="page-container" style={{ paddingTop: 28 }}>

        <div style={{ marginBottom: 28, maxWidth: 640 }}>
          <p style={{ fontSize: 14, color: '#6b7280', lineHeight: 1.75, marginTop: 0 }}>
            AutoMPG is an end-to-end Data Science project demonstrating the complete machine learning lifecycle — from raw data to a deployed prediction API. It uses a trained Random Forest pipeline to estimate automotive fuel consumption from four vehicle specifications.
          </p>
        </div>

        {/* Workflow */}
        <div style={{ marginBottom: 48 }}>
          <h2 style={{ fontSize: 16, fontWeight: 800, color: '#111827', fontFamily: 'Manrope,Inter,system-ui', marginBottom: 20 }}>Data Science Workflow</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {WORKFLOW.map((step, idx) => (
              <div key={step.step} style={{ display: 'flex', gap: 16, padding: '16px 20px', borderRadius: 12, background: '#fff', border: '1px solid #f3f4f6', boxShadow: '0 1px 4px rgba(0,0,0,0.04)', transition: 'border-color 0.2s' }}>
                <div style={{ width: 36, height: 36, borderRadius: 10, background: `${ICON_COLORS[idx % ICON_COLORS.length]}15`, border: `1px solid ${ICON_COLORS[idx % ICON_COLORS.length]}30`, color: ICON_COLORS[idx % ICON_COLORS.length], display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {step.icon}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                    <span style={{ fontSize: 10, color: '#9ca3af', fontFamily: 'ui-monospace,monospace', fontWeight: 700 }}>Step {step.step}</span>
                    <h3 style={{ fontSize: 13, fontWeight: 700, color: '#111827', margin: 0 }}>{step.title}</h3>
                  </div>
                  <p style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.65, margin: 0 }}>{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tech stack */}
        <div style={{ marginBottom: 48 }}>
          <h2 style={{ fontSize: 16, fontWeight: 800, color: '#111827', fontFamily: 'Manrope,Inter,system-ui', marginBottom: 20 }}>Technology Stack</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 14 }} className="md:grid-cols-3">
            {STACK.map((cat) => (
              <div key={cat.category} style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 12, padding: 20, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                <h3 style={{ fontSize: 10, fontWeight: 700, color: '#f97316', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 16 }}>{cat.category}</h3>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {cat.items.map(item => (
                    <li key={item.n}>
                      <p style={{ fontSize: 13, fontWeight: 600, color: '#111827', marginBottom: 2 }}>{item.n}</p>
                      <p style={{ fontSize: 11, color: '#9ca3af' }}>{item.d}</p>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Model card */}
        <div style={{ background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: 28, maxWidth: 580, boxShadow: '0 1px 6px rgba(0,0,0,0.05)' }}>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: '#111827', marginBottom: 20 }}>Model Card</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px 32px' }}>
            {[
              ['Algorithm','Random Forest Regressor'], ['Framework','scikit-learn Pipeline'],
              ['Input features','m (kg), ec (cm³), ep (kW), Ft'], ['Target','Fuel consumption'],
              ['MAE (test)','0.3355'], ['RMSE (test)','0.5243'],
              ['R² (test)','0.9117'], ['Serialisation','joblib (.pkl)'],
            ].map(([label,value]) => (
              <div key={label}>
                <p style={{ fontSize: 10, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 3 }}>{label}</p>
                <p style={{ fontSize: 13, fontWeight: 600, color: '#111827' }}>{value}</p>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 20, padding: '10px 14px', borderRadius: 8, background: '#fffbeb', border: '1px solid #fde68a', fontSize: 11, color: '#92400e', lineHeight: 1.6 }}>
            Confirm the target variable unit from dataset documentation before interpreting MAE and RMSE values.
          </div>
        </div>

      </div>
    </div>
  );
}
