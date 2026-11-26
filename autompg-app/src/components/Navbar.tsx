import { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Gauge, Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { label: 'Home',      to: '/' },
  { label: 'Predict',   to: '/predict' },
  { label: 'Analytics', to: '/analytics' },
  { label: 'Model',     to: '/model' },
  { label: 'About',     to: '/about' },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <header style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, height: 60,
      display: 'flex', alignItems: 'center',
      background: '#ffffff',
      borderBottom: '1px solid #eaecf0',
      boxShadow: scrolled ? '0 1px 8px rgba(0,0,0,0.08)' : 'none',
      transition: 'box-shadow 0.2s',
    }}>
      <div className="page-container w-full flex items-center justify-between">

        {/* Logo */}
        <NavLink to="/" style={{ display:'flex', alignItems:'center', gap:9, textDecoration:'none' }}>
          <div style={{ width:32, height:32, borderRadius:9, background:'#e8521a',
            display:'flex', alignItems:'center', justifyContent:'center',
            boxShadow:'0 2px 6px rgba(232,82,26,0.35)' }}>
            <Gauge style={{ width:16, height:16, color:'#fff' }} strokeWidth={2.5}/>
          </div>
          <span style={{ fontFamily:'Manrope,Inter,system-ui', fontWeight:800, fontSize:16, color:'#1a1a2e', letterSpacing:'-0.015em' }}>
            Auto<span style={{ color:'#e8521a' }}>MPG</span>
          </span>
        </NavLink>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center" style={{ gap:2 }}>
          {NAV_LINKS.map(link => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'}
              style={({ isActive }) => ({
                padding:'6px 14px', borderRadius:8, fontSize:14, fontWeight:500,
                color: isActive ? '#e8521a' : '#6b7280',
                background: isActive ? '#fff4ee' : 'transparent',
                textDecoration:'none', transition:'all 0.15s',
              })}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* CTA */}
        <div className="hidden md:block">
          <NavLink to="/predict" className="btn-primary" style={{ fontSize:13, padding:'8px 18px' }}>
            Try Prediction
          </NavLink>
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden btn-ghost p-2" onClick={() => setOpen(v=>!v)}>
          {open ? <X style={{width:20,height:20}}/> : <Menu style={{width:20,height:20}}/>}
        </button>
      </div>

      {open && (
        <div style={{ position:'absolute', top:60, left:0, right:0, background:'#fff',
          borderBottom:'1px solid #eaecf0', padding:'8px 16px 12px',
          boxShadow:'0 4px 16px rgba(0,0,0,0.08)' }} className="md:hidden">
          {NAV_LINKS.map(link => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'}
              style={({ isActive }) => ({
                display:'block', padding:'10px 14px', borderRadius:8, fontSize:14, fontWeight:500,
                color: isActive ? '#e8521a' : '#6b7280',
                background: isActive ? '#fff4ee' : 'transparent', textDecoration:'none',
              })}>
              {link.label}
            </NavLink>
          ))}
          <NavLink to="/predict" className="btn-primary" style={{ display:'flex', justifyContent:'center', marginTop:8 }}>
            Try Prediction
          </NavLink>
        </div>
      )}
    </header>
  );
}
