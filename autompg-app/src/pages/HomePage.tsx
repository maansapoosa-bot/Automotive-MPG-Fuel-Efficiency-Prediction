import { Link } from 'react-router-dom';
import { ArrowRight, TrendingUp, BarChart2, Zap, Weight, Settings, Fuel, CheckCircle, Shield } from 'lucide-react';

// Free Unsplash automotive images — no API key needed, direct CDN URLs
const IMG = {
  // modern car interior dashboard — dark, instrument cluster visible
  dashboard: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1600&q=80&auto=format&fit=crop',
  // fuel nozzle at pump
  nozzle: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80&auto=format&fit=crop',
  // car engine closeup
  engine: 'https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=800&q=80&auto=format&fit=crop',
  // modern car front view on road
  car: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1600&q=80&auto=format&fit=crop',
  // speedometer closeup
  speedo: 'https://images.unsplash.com/photo-1504222490345-c075b7764a93?w=800&q=80&auto=format&fit=crop',
};

export default function HomePage() {
  return (
    <div style={{ background: '#fafafa' }}>

      {/* ═══════════════════════════════════════════════════════════
          HERO — Full-bleed car image background, white content left
      ═══════════════════════════════════════════════════════════ */}
      <section style={{ position: 'relative', minHeight: '92vh', display: 'flex', alignItems: 'center', paddingTop: 60, overflow: 'hidden' }}>

        {/* Background: real car image, right half */}
        <div style={{
          position: 'absolute', top: 0, right: 0, width: '55%', height: '100%',
          backgroundImage: `url(${IMG.car})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center left',
        }}>
          {/* Fade from white on the left */}
          <div style={{
            position: 'absolute', inset: 0,
            background: 'linear-gradient(to right, #fafafa 0%, rgba(250,250,250,0.85) 25%, rgba(250,250,250,0.3) 60%, transparent 100%)',
          }}/>
          {/* Fade at bottom */}
          <div style={{
            position: 'absolute', bottom: 0, left: 0, right: 0, height: '30%',
            background: 'linear-gradient(to top, #fafafa, transparent)',
          }}/>
        </div>

        {/* Content */}
        <div className="page-container" style={{ position: 'relative', zIndex: 1, paddingTop: 80, paddingBottom: 80 }}>
          <div style={{ maxWidth: 560 }}>

            {/* Badge */}
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '6px 14px', borderRadius: 4, background: '#dc2626',
              marginBottom: 24, boxShadow: '0 2px 8px rgba(220,38,38,0.3)',
            }}>
              <TrendingUp style={{ width: 12, height: 12, color: '#fff' }} />
              <span style={{ fontSize: 11, fontWeight: 800, color: '#fff', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                Fuel Costs Are Rising
              </span>
            </div>

            {/* Headline */}
            <h1 style={{
              fontFamily: 'Manrope, Inter, system-ui', fontWeight: 900,
              fontSize: 'clamp(2.2rem, 5vw, 3.6rem)', lineHeight: 1.1,
              color: '#1a1a2e', letterSpacing: '-0.03em', marginBottom: 16,
            }}>
              Are You Tracking<br />
              <span style={{
                background: 'linear-gradient(135deg, #e8521a, #c2410c)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              }}>
                Every Drop?
              </span>
            </h1>

            <p style={{ fontSize: 16, color: '#4b5563', lineHeight: 1.75, marginBottom: 32, maxWidth: 460 }}>
              Unmonitored fuel usage drains your budget fast. AutoMPG predicts vehicle
              fuel consumption using a trained Random Forest model — just enter four specifications.
            </p>

            {/* Input feature chips */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 36 }}>
              {[
                { icon: <Weight style={{ width: 12, height: 12 }} />, code: 'm (kg)',   label: 'Mass',         c: '#e8521a', bg: '#fff4ee', b: '#fcc8a8' },
                { icon: <Settings style={{ width: 12, height: 12 }} />, code: 'ec (cm³)', label: 'Displacement', c: '#6366f1', bg: '#f5f3ff', b: '#ddd6fe' },
                { icon: <Zap style={{ width: 12, height: 12 }} />,      code: 'ep (kW)',  label: 'Power',        c: '#059669', bg: '#f0fdf4', b: '#bbf7d0' },
                { icon: <Fuel style={{ width: 12, height: 12 }} />,     code: 'Ft',       label: 'Fuel Type',    c: '#0284c7', bg: '#f0f9ff', b: '#bae6fd' },
              ].map(inp => (
                <div key={inp.code} style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  padding: '5px 12px', borderRadius: 8,
                  background: inp.bg, border: `1px solid ${inp.b}`, fontSize: 12,
                  boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
                }}>
                  <span style={{ color: inp.c }}>{inp.icon}</span>
                  <span style={{ fontFamily: 'ui-monospace,monospace', color: inp.c, fontWeight: 700 }}>{inp.code}</span>
                  <span style={{ color: '#d1d5db' }}>·</span>
                  <span style={{ color: '#6b7280' }}>{inp.label}</span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <Link to="/predict" style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                padding: '13px 28px', borderRadius: 10, fontSize: 15, fontWeight: 700,
                background: '#e8521a', color: '#fff', textDecoration: 'none',
                boxShadow: '0 2px 8px rgba(232,82,26,0.4)',
              }}>
                Predict Fuel Consumption <ArrowRight style={{ width: 16, height: 16 }} />
              </Link>
              <Link to="/analytics" style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                padding: '13px 24px', borderRadius: 10, fontSize: 15, fontWeight: 600,
                background: '#fff', color: '#374151', textDecoration: 'none',
                border: '1px solid #e5e7eb', boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
              }}>
                Explore Analytics <BarChart2 style={{ width: 16, height: 16 }} />
              </Link>
            </div>

            {/* Trust signals */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, marginTop: 36 }}>
              {[
                { icon: <Shield style={{ width: 14, height: 14 }} />, text: 'R² Score 0.912' },
                { icon: <CheckCircle style={{ width: 14, height: 14 }} />, text: 'MAE 0.336' },
                { icon: <CheckCircle style={{ width: 14, height: 14 }} />, text: '9 fuel categories' },
              ].map(t => (
                <div key={t.text} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: '#6b7280' }}>
                  <span style={{ color: '#e8521a' }}>{t.icon}</span>
                  {t.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          DASHBOARD SECTION — real speedo image as background
      ═══════════════════════════════════════════════════════════ */}
      <section style={{ position: 'relative', overflow: 'hidden', background: '#fff', borderTop: '1px solid #eaecf0', borderBottom: '1px solid #eaecf0' }}>

        {/* Speedo image — decorative right side */}
        <div style={{
          position: 'absolute', right: 0, top: 0, bottom: 0, width: '45%',
          backgroundImage: `url(${IMG.speedo})`,
          backgroundSize: 'cover', backgroundPosition: 'center',
          opacity: 0.12,
        }} />
        <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: '45%', background: 'linear-gradient(to right, #fff 0%, transparent 100%)' }} />

        <div className="page-container" style={{ position: 'relative', zIndex: 1, paddingTop: 56, paddingBottom: 56 }}>
          <div style={{ maxWidth: 640 }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#e8521a', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 6 }}>
              Instrument Cluster
            </p>
            <h2 style={{ fontFamily: 'Manrope,Inter,system-ui', fontSize: 22, fontWeight: 800, color: '#1a1a2e', letterSpacing: '-0.02em', marginBottom: 24 }}>
              Real vehicle inputs power the prediction
            </h2>

            {/* Stats grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 12 }} className="sm:grid-cols-4">
              {[
                { val: '0.912', label: 'R² Score',       sub: 'Variance explained',   c: '#e8521a', bg: '#fff4ee', b: '#fcc8a8' },
                { val: '0.336', label: 'MAE',             sub: 'Mean absolute error',  c: '#6366f1', bg: '#f5f3ff', b: '#ddd6fe' },
                { val: '9',     label: 'Fuel categories', sub: 'Petrol → Electric',    c: '#059669', bg: '#f0fdf4', b: '#bbf7d0' },
                { val: '4',     label: 'Input features',  sub: 'm · ec · ep · Ft',     c: '#0284c7', bg: '#f0f9ff', b: '#bae6fd' },
              ].map(s => (
                <div key={s.label} style={{ background: s.bg, border: `1px solid ${s.b}`, borderRadius: 12, padding: '14px 16px' }}>
                  <p style={{ fontSize: 26, fontWeight: 900, color: s.c, fontFamily: 'Manrope,Inter,system-ui', letterSpacing: '-0.025em', lineHeight: 1 }}>{s.val}</p>
                  <p style={{ fontSize: 12, fontWeight: 600, color: '#374151', marginTop: 6 }}>{s.label}</p>
                  <p style={{ fontSize: 11, color: '#9ca3af', marginTop: 2 }}>{s.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          NOZZLE + PIPELINE SECTION — fuel nozzle image left
      ═══════════════════════════════════════════════════════════ */}
      <section style={{ position: 'relative', overflow: 'hidden', background: '#fafafa', padding: '64px 0' }}>

        {/* Nozzle image left side — decorative */}
        <div style={{
          position: 'absolute', left: 0, top: 0, bottom: 0, width: '38%',
          backgroundImage: `url(${IMG.nozzle})`,
          backgroundSize: 'cover', backgroundPosition: 'center right',
          opacity: 0.15,
        }} />
        <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '38%', background: 'linear-gradient(to left, #fafafa 0%, transparent 100%)' }} />

        <div className="page-container" style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ marginBottom: 32 }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#e8521a', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>How It Works</p>
            <h2 style={{ fontFamily: 'Manrope,Inter,system-ui', fontSize: 22, fontWeight: 800, color: '#1a1a2e', letterSpacing: '-0.02em', marginBottom: 8 }}>
              Inputs → Pipeline → Prediction
            </h2>
            <p style={{ fontSize: 13, color: '#6b7280', maxWidth: 460, lineHeight: 1.7 }}>
              Four vehicle parameters pass through the trained scikit-learn pipeline and produce one fuel consumption estimate.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 12 }} className="md:grid-cols-4">
            {[
              { n: '01', title: 'Four features',   body: 'Mass, displacement, power, and fuel type — the exact columns the model was trained on.',               c: '#e8521a', bg: '#fff',     b: '#eaecf0' },
              { n: '02', title: 'Imputation',       body: 'Missing values filled with median (numerical) or most-frequent (categorical).',                        c: '#059669', bg: '#fff',     b: '#eaecf0' },
              { n: '03', title: 'OHE encoding',     body: 'Fuel type categories converted to binary indicator columns the model understands.',                    c: '#6366f1', bg: '#fff',     b: '#eaecf0' },
              { n: '04', title: 'Forest vote',      body: '100 decision trees each predict a value. The mean of all votes is returned as the consumption figure.', c: '#0284c7', bg: '#fff',     b: '#eaecf0' },
            ].map((item, i) => (
              <div key={item.n} style={{
                background: item.bg, border: `1px solid ${item.b}`,
                borderTop: `3px solid ${item.c}`,
                borderRadius: 12, padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
              }}>
                <div style={{ fontSize: 10, fontFamily: 'ui-monospace,monospace', color: item.c, fontWeight: 800, marginBottom: 10 }}>{item.n}</div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#1a1a2e', marginBottom: 6 }}>{item.title}</div>
                <div style={{ fontSize: 12, color: '#6b7280', lineHeight: 1.65 }}>{item.body}</div>
                {i < 3 && (
                  <div style={{ fontSize: 18, color: '#d1d5db', marginTop: 12, textAlign: 'right' }}>→</div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          ENGINE SECTION — feature cards, clean white
      ═══════════════════════════════════════════════════════════ */}
      <section style={{ background: '#fff', borderTop: '1px solid #eaecf0', padding: '64px 0' }}>
        <div className="page-container">
          <div style={{ marginBottom: 36, display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
            <div>
              <p style={{ fontSize: 11, fontWeight: 700, color: '#e8521a', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>Capabilities</p>
              <h2 style={{ fontFamily: 'Manrope,Inter,system-ui', fontSize: 22, fontWeight: 800, color: '#1a1a2e', letterSpacing: '-0.02em', margin: 0 }}>
                What AutoMPG gives you
              </h2>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 16 }} className="md:grid-cols-3">
            {[
              {
                icon: <TrendingUp style={{ width: 22, height: 22 }} />,
                title: 'Instant MPG Prediction',
                desc: 'Enter mass, displacement, power and fuel type. The trained Random Forest pipeline returns an MPG estimate in under a second.',
                c: '#e8521a', bg: '#fff4ee', border: '#fcc8a8',
                link: '/predict', linkLabel: 'Try prediction →',
              },
              {
                icon: <BarChart2 style={{ width: 22, height: 22 }} />,
                title: 'Analytics Dashboard',
                desc: 'Interactive charts built from actual notebook EDA — fuel type distributions, consumption vs mass, power, and displacement trends.',
                c: '#6366f1', bg: '#f5f3ff', border: '#ddd6fe',
                link: '/analytics', linkLabel: 'View analytics →',
              },
              {
                icon: <CheckCircle style={{ width: 22, height: 22 }} />,
                title: 'Real Model Metrics',
                desc: 'R² 0.912 · MAE 0.336 · RMSE 0.524 — real evaluation results from the held-out test set. No invented numbers.',
                c: '#059669', bg: '#f0fdf4', border: '#bbf7d0',
                link: '/model', linkLabel: 'View model →',
              },
            ].map(f => (
              <div key={f.title} style={{
                background: '#fff', border: '1px solid #eaecf0', borderRadius: 14,
                padding: '24px', boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
                display: 'flex', flexDirection: 'column',
              }}>
                {/* Icon badge */}
                <div style={{
                  width: 44, height: 44, borderRadius: 12,
                  background: f.bg, border: `1px solid ${f.border}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: f.c, marginBottom: 16,
                }}>
                  {f.icon}
                </div>
                <h3 style={{ fontSize: 15, fontWeight: 700, color: '#1a1a2e', marginBottom: 8, fontFamily: 'Manrope,Inter,system-ui' }}>{f.title}</h3>
                <p style={{ fontSize: 13, color: '#6b7280', lineHeight: 1.7, flex: 1, marginBottom: 16 }}>{f.desc}</p>
                <Link to={f.link} style={{ fontSize: 13, fontWeight: 600, color: f.c, textDecoration: 'none' }}>
                  {f.linkLabel}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
          CTA — solid branded section, no dark image overlay issues
      ═══════════════════════════════════════════════════════════ */}
      <section style={{ background: '#fafafa', borderTop: '1px solid #eaecf0', padding: '72px 0' }}>
        <div className="page-container">
          <div style={{
            background: 'linear-gradient(135deg, #1a1a2e 0%, #2d1a0e 100%)',
            borderRadius: 20, padding: '0', overflow: 'hidden',
            display: 'grid', gridTemplateColumns: '1fr',
            boxShadow: '0 8px 40px rgba(0,0,0,0.18)',
          }} className="lg:grid-cols-2">

            {/* Left — text */}
            <div style={{ padding: '52px 48px' }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: '#f97316', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 12 }}>
                Ready to try it?
              </p>
              <h2 style={{ fontFamily: 'Manrope,Inter,system-ui', fontSize: 28, fontWeight: 900, color: '#ffffff', letterSpacing: '-0.025em', marginBottom: 14, lineHeight: 1.15 }}>
                Start your first<br />prediction now
              </h2>
              <p style={{ fontSize: 14, color: '#94a3b8', maxWidth: 360, lineHeight: 1.75, marginBottom: 32 }}>
                The model is loaded and ready. Enter your vehicle's four specifications and get an instant MPG estimate from the trained Random Forest pipeline.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                <Link to="/predict" style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8,
                  padding: '13px 28px', borderRadius: 10, fontSize: 15, fontWeight: 700,
                  background: '#e8521a', color: '#fff', textDecoration: 'none',
                  boxShadow: '0 2px 12px rgba(232,82,26,0.5)',
                }}>
                  Open Prediction Form <ArrowRight style={{ width: 16, height: 16 }} />
                </Link>
                <Link to="/analytics" style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8,
                  padding: '13px 24px', borderRadius: 10, fontSize: 15, fontWeight: 600,
                  background: 'rgba(255,255,255,0.08)', color: '#e2e8f0', textDecoration: 'none',
                  border: '1px solid rgba(255,255,255,0.15)',
                }}>
                  View Analytics <BarChart2 style={{ width: 16, height: 16 }} />
                </Link>
              </div>
            </div>

            {/* Right — metric highlights */}
            <div style={{
              padding: '52px 48px',
              background: 'rgba(255,255,255,0.04)',
              borderLeft: '1px solid rgba(255,255,255,0.08)',
              display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 20,
            }}>
              {[
                { label: 'R² Score',  value: '0.912', sub: '91.2% of fuel consumption variance explained', color: '#f97316' },
                { label: 'MAE',       value: '0.336', sub: 'Mean absolute error on the held-out test set',  color: '#6366f1' },
                { label: 'RMSE',      value: '0.524', sub: 'Root mean squared error — test set',            color: '#10b981' },
              ].map(m => (
                <div key={m.label} style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                  <div style={{ width: 3, height: 44, borderRadius: 2, background: m.color, flexShrink: 0 }} />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: m.color, textTransform: 'uppercase', letterSpacing: '0.07em' }}>{m.label}</span>
                      <span style={{ fontSize: 22, fontWeight: 900, color: '#ffffff', fontFamily: 'Manrope,Inter,system-ui', letterSpacing: '-0.02em' }}>{m.value}</span>
                    </div>
                    <p style={{ fontSize: 11, color: '#64748b', margin: 0, lineHeight: 1.5 }}>{m.sub}</p>
                  </div>
                </div>
              ))}
              <p style={{ fontSize: 11, color: '#475569', marginTop: 4, lineHeight: 1.5 }}>
                Real evaluation results — Random Forest Regressor trained on 7.55M records.
              </p>
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}
