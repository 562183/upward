import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { useSession, hasBackend, signOut } from '../lib/store.js';

// ---------- icons (stroke icons, 20px) ----------
const P = {
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  mountain: 'M3 20 10 8l4 6 2-3 5 9Z',
  sun: 'M12 4V2m0 20v-2m8-8h2M2 12h2m13.66-5.66 1.41-1.41M4.93 19.07l1.41-1.41m0-11.32L4.93 4.93m14.14 14.14-1.41-1.41M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10',
  bed: 'M3 18V8m0 6h18v4M21 18v-4a3 3 0 0 0-3-3h-7v3M7 11a1.5 1.5 0 1 0 0-.01',
  users: 'M16 20v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M22 20v-1a4 4 0 0 0-3-3.87M16 4.13a3.5 3.5 0 0 1 0 6.75',
  phone: 'M7 2h10a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1ZM11 18h2',
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Zm0 0v14m6-12v14',
  scale: 'M12 3v18M5 7h14M5 7l-3 7a3 3 0 0 0 6 0L5 7Zm14 0-3 7a3 3 0 0 0 6 0l-3-7ZM8 21h8',
  wifi: 'M2 2l20 20M8.5 16.5a5 5 0 0 1 7 0M5 13a10 10 0 0 1 5.17-2.8M19 13a10 10 0 0 0-2.17-1.6M12 20h.01',
  route: 'M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM6 15V9a4 4 0 0 1 4-4h6M18 9v6a4 4 0 0 1-4 4H8',
  layers: 'M12 2 2 7l10 5 10-5-10-5ZM2 17l10 5 10-5M2 12l10 5 10-5',
  plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', x: 'M6 6l12 12M18 6 6 18',
  arrow: 'M5 12h14m-6-6 6 6-6 6', back: 'M19 12H5m6-6-6 6 6 6',
  share: 'M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v14',
  download: 'M12 3v13m-5-5 5 5 5-5M4 21h16',
  swap: 'M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7',
  split: 'M12 3v18M5 8l-3 4 3 4M19 8l3 4-3 4',
  merge: 'M8 6l4 4 4-4M12 10v11M4 3h4M16 3h4',
  check: 'M5 12l5 5L20 7', locate: 'M12 2v3m0 14v3M2 12h3m14 0h3M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8',
  trash: 'M4 7h16M10 11v6M14 11v6M5 7l1 13a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-13M9 7V4h6v3',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1', mail: 'M3 5h18v14H3zM3 6l9 7 9-7', globe: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20',
  menu: 'M4 6h16M4 12h16M4 18h16', star: 'm12 3 2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7Z',
  badge: 'M12 2l2.4 2.4H18v3.6L20.4 12 18 14.4V18h-3.6L12 20.4 9.6 18H6v-3.6L3.6 12 6 9.6V6h3.6ZM8.5 12l2.5 2.5 4.5-5',
  print: 'M6 9V3h12v6M6 18H4v-7h16v7h-2M8 14h8v7H8z', edit: 'M4 20h4L19 9l-4-4L4 16v4Z',
};
export function Icon({ name, size = 20, stroke = 1.8, ...rest }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...rest}><path d={P[name]} /></svg>;
}

export function Logo() {
  return <Link to="/" className="logo" aria-label="Upward home">
    <svg width="34" height="34" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#215d00" /><path d="M12 46 27 24l7 10 5-7 13 19Z" fill="#fff" /><path d="M27 24V12m0 0-5 5m5-5 5 5" stroke="#fff" strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
    Upward
  </Link>;
}

// ---------- contour background (generated, deterministic) ----------
export function Contours({ seed = 7, opacity = 0.5, color = '#cfe0c3', density = 9 }) {
  const paths = useMemo(() => {
    let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const out = [];
    const centres = Array.from({ length: 4 }, () => [rnd() * 1200, rnd() * 800, 0.6 + rnd() * 0.8]);
    for (const [cx, cy, k] of centres) {
      const ph = Array.from({ length: 4 }, () => rnd() * 6.28);
      for (let r = 40; r < 40 + density * 46; r += 46) {
        const pts = [];
        for (let a = 0; a <= 64; a++) {
          const t = a / 64 * Math.PI * 2;
          const w = 1 + 0.18 * Math.sin(3 * t + ph[0]) + 0.1 * Math.sin(5 * t + ph[1]) + 0.06 * Math.sin(7 * t + ph[2] + r / 90);
          pts.push([cx + Math.cos(t) * r * w * 1.4 * k, cy + Math.sin(t) * r * w * k]);
        }
        out.push('M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z');
      }
    }
    return out;
  }, [seed, density]);
  return <div className="contours" aria-hidden="true"><svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice">{paths.map((d, i) => <path key={i} d={d} fill="none" stroke={color} strokeWidth="1.2" opacity={opacity} />)}</svg></div>;
}

// ---------- trail badge: real route in a contour circle ----------
export function TrailBadge({ pts, size = 180, id = 'b', stroke = '#fff', bg = true }) {
  const d = useMemo(() => {
    if (!pts?.length) return null;
    const lat0 = pts.reduce((a, p) => a + p[1], 0) / pts.length, k = Math.cos(lat0 * Math.PI / 180);
    const xs = pts.map(p => p[0] * k), ys = pts.map(p => -p[1]);
    const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
    const sc = 120 / Math.max(maxx - minx, maxy - miny), ox = 100 - (minx + maxx) / 2 * sc, oy = 100 - (miny + maxy) / 2 * sc;
    const P2 = xs.map((x, i) => [x * sc + ox, ys[i] * sc + oy]);
    return { path: 'M' + P2.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L'), s: P2[0], e: P2[P2.length - 1] };
  }, [pts]);
  return <svg className="badge" width={size} height={size} viewBox="0 0 200 200" role="img" aria-label="Route shape">
    <defs>
      <radialGradient id={`g${id}`} cx=".35" cy=".3" r=".9"><stop offset="0" stopColor="#5f8f45" /><stop offset=".55" stopColor="#2f6a18" /><stop offset="1" stopColor="#1c3f0c" /></radialGradient>
      <clipPath id={`c${id}`}><circle cx="100" cy="100" r="96" /></clipPath>
    </defs>
    {bg && <><circle cx="100" cy="100" r="99" fill="#fff" /><circle cx="100" cy="100" r="96" fill={`url(#g${id})`} />
      <g clipPath={`url(#c${id})`} stroke="#fff" strokeOpacity=".13" fill="none">{[30, 48, 66, 84, 102, 120].map((r, i) => <ellipse key={r} cx={70 + i * 6} cy={60 + i * 4} rx={r * 1.25} ry={r} />)}</g></>}
    {d && <>
      <path d={d.path} fill="none" stroke="rgba(0,0,0,.25)" strokeWidth="7" strokeLinejoin="round" strokeLinecap="round" transform="translate(0 2)" />
      <path d={d.path} fill="none" stroke={stroke} strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={d.s[0]} cy={d.s[1]} r="8" fill="#7b78f0" stroke="#fff" strokeWidth="3" />
      {Math.hypot(d.s[0] - d.e[0], d.s[1] - d.e[1]) > 10 && <circle cx={d.e[0]} cy={d.e[1]} r="8" fill="#7b78f0" stroke="#fff" strokeWidth="3" />}
    </>}
  </svg>;
}

// ---------- toast ----------
const ToastCtx = createContext(() => {});
export function ToastProvider({ children }) {
  const [msg, setMsg] = useState(''); const t = useRef();
  const show = useCallback(m => { setMsg(m); clearTimeout(t.current); t.current = setTimeout(() => setMsg(''), 2600); }, []);
  return <ToastCtx.Provider value={show}>{children}<div className={'toast' + (msg ? ' on' : '')} role="status">{msg}</div></ToastCtx.Provider>;
}
export const useToast = () => useContext(ToastCtx);

export function Modal({ onClose, children, label }) {
  useEffect(() => { const k = e => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [onClose]);
  return <div className="modal-bg" onMouseDown={e => e.target === e.currentTarget && onClose()}><div className="modal" role="dialog" aria-modal="true" aria-label={label}>{children}</div></div>;
}

// ---------- nav & footer ----------
export function Nav() {
  const [open, setOpen] = useState(false), [scrolled, setScrolled] = useState(false);
  const loc = useLocation(), session = useSession();
  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => { const f = () => setScrolled(scrollY > 8); f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f); }, []);
  return <header className={`nav${open ? ' open' : ''}${scrolled ? ' scrolled' : ''}`}>
    <div className="wrap">
      <Logo />
      <nav className="navlinks" aria-label="Main">
        <NavLink to="/trails">Trails</NavLink>
        <NavLink to="/planner">Planner</NavLink>
        <NavLink to="/gear">Gear</NavLink>
        <NavLink to="/journal">Journal</NavLink>
        <NavLink to="/hosts">For hosts</NavLink>
        <NavLink to="/about">About</NavLink>
      </nav>
      <div className="navright">
        <Link to="/app" className="btn purple sm"><Icon name="phone" size={16} />Get the app</Link>
        {session ? <Link to="/plans" className="btn sm">My plans</Link>
          : <Link to={hasBackend ? '/login' : '/plans'} className="btn sm">{hasBackend ? 'Log in or sign up' : 'My plans'}</Link>}
      </div>
      <button className="iconbtn menu-btn" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(o => !o)}><Icon name={open ? 'x' : 'menu'} /></button>
    </div>
  </header>;
}

export function Footer() {
  const session = useSession();
  return <footer className="footer">
    <div className="wrap">
      <div className="cols">
        <div><Logo /><p className="mute small" style={{ marginTop: 14, maxWidth: '30ch' }}>The free planner for multi-day hikes. Map the route, split it into days, find a bed for every night.</p>
          <p className="mute small">hello@upward.example</p></div>
        <div><h4>On the trail</h4><Link to="/trails">Trails</Link><Link to="/trails#request">Request a trail</Link><Link to="/gear">Gear</Link><Link to="/journal">Journal</Link></div>
        <div><h4>For hosts</h4><Link to="/hosts">List your accommodation</Link></div>
        <div><h4>Product</h4><Link to="/planner">Planner</Link><Link to="/app">Mobile app</Link><Link to="/plans">My plans</Link></div>
        <div><h4>Off the trail</h4><Link to="/about">About</Link><Link to="/contact">Contact</Link><Link to="/privacy">Privacy</Link>{session && <button className="link" style={{ border: 0, background: 'none', padding: '4px 0', cursor: 'pointer' }} onClick={signOut}>Sign out</button>}</div>
      </div>
      <div className="row between small mute" style={{ marginTop: 48, borderTop: '1px solid var(--line)', paddingTop: 20 }}>
        <span>© {new Date().getFullYear()} Upward. All rights reserved.</span>
        <span>Maps © OpenStreetMap contributors · OpenTopoMap · OpenFreeMap. Weather by Open-Meteo.</span>
      </div>
    </div>
  </footer>;
}

export function Loading({ h = 300 }) { return <div className="skeleton" style={{ height: h }} />; }

export function useNetlifyForm(name) {
  const [state, setState] = useState('idle');
  const submit = async (fields) => {
    setState('sending');
    try {
      const body = new URLSearchParams({ 'form-name': name, ...fields }).toString();
      const r = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body });
      if (!r.ok) throw new Error();
      setState('sent');
    } catch { setState('error'); }
  };
  return [state, submit];
}
