import { useEffect, useMemo, useRef, useState } from 'react';
import { dayColor, fmtN } from '../lib/geo.js';

// Elevation profile with coloured stages, hover crosshair and click-to-select.
export default function Profile({ v, st, selected = -1, hoverIdx = null, onHover, onSelect, compact = false }) {
  const box = useRef(null); const [W, setW] = useState(600); const [H, setH] = useState(180);
  useEffect(() => {
    let raf = 0, n = 0;
    const ro = new ResizeObserver(([e]) => {
      const w = Math.round(e.contentRect.width), h = Math.round(e.contentRect.height);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        window.__crumb?.(`profile resize ${w}x${h} #${++n}`);
        setW(o => Math.abs(o - w) > 1 ? w : o); setH(o => Math.abs(o - h) > 1 ? h : o);
      });
    });
    ro.observe(box.current); return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []);
  const pl = compact || W < 520 ? 8 : 44, pr = 8, pt = 10, pb = compact ? 6 : 22;
  const g = useMemo(() => {
    if (!v) return null;
    const lo = Math.floor((v.min - 50) / 100) * 100, hi = Math.ceil((v.max + 50) / 100) * 100;
    const X = i => pl + (W - pl - pr) * i / v.N, Y = e => pt + (H - pt - pb) * (1 - (e - lo) / (hi - lo || 1));
    const step = Math.max(1, Math.floor(v.N / Math.max(200, W)));
    const seg = (a, b) => { let s = ''; for (let i = a; i <= b; i += step) s += (s ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v.ele[i]).toFixed(1); s += 'L' + X(b).toFixed(1) + ' ' + Y(v.ele[b]).toFixed(1); return s; };
    const areas = (st?.length ? st : [{ i0: 0, i1: v.N }]).map((s, d) => ({ d, line: seg(s.i0, s.i1), area: seg(s.i0, s.i1) + `L${X(s.i1).toFixed(1)} ${H - pb}L${X(s.i0).toFixed(1)} ${H - pb}Z`, x0: X(s.i0), x1: X(s.i1) }));
    const yt = []; const span = hi - lo, ystep = span > 2000 ? 1000 : span > 800 ? 500 : span > 300 ? 200 : 100;
    for (let e = Math.ceil(lo / ystep) * ystep; e <= hi; e += ystep) yt.push(e);
    const kmTot = v.kmAt(v.N), kstep = kmTot > 150 ? 25 : kmTot > 60 ? 10 : 5, xt = [];
    for (let k = kstep; k < kmTot; k += kstep) xt.push(k);
    return { X, Y, areas, yt, xt, lo, hi };
  }, [v, st, W, H, pl, pb]);
  if (!v) return <div ref={box} style={{ height: '100%' }} />;
  const move = e => {
    const r = box.current.getBoundingClientRect(), x = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
    const i = Math.round((x - pl) / (W - pl - pr) * v.N); onHover?.(i < 0 || i > v.N ? null : i);
  };
  const click = () => { if (hoverIdx == null || !st) return; const d = st.findIndex(s => hoverIdx >= s.i0 && hoverIdx <= s.i1); if (d >= 0) onSelect?.(d === selected ? -1 : d); };
  const hx = hoverIdx != null ? g.X(hoverIdx) : null;
  return <div ref={box} style={{ position: 'relative', height: '100%', minHeight: compact ? 60 : 120 }} onMouseMove={move} onMouseLeave={() => onHover?.(null)} onTouchMove={move} onClick={click}>
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0, cursor: onSelect ? 'pointer' : 'default' }} role="img" aria-label={`Elevation profile, ${fmtN(v.min)} to ${fmtN(v.max)} metres`}>
      {!compact && g.yt.map(e => <g key={e}><line x1={pl} x2={W - pr} y1={g.Y(e)} y2={g.Y(e)} stroke="#e4e7e4" />{pl > 10 && <text x={pl - 6} y={g.Y(e) + 4} fontSize="11" textAnchor="end" fill="#9aa39a">{fmtN(e)}</text>}</g>)}
      {!compact && W > 380 && g.xt.map(k => <text key={k} x={g.X(k * 1000 / v.step)} y={H - 6} fontSize="11" textAnchor="middle" fill="#9aa39a">{k} km</text>)}
      {g.areas.map(a => {
        const c = st?.length ? dayColor(a.d) : '#33820d', dim = selected >= 0 && selected !== a.d;
        return <g key={a.d} opacity={dim ? 0.35 : 1}>
          <path d={a.area} fill={c} fillOpacity={selected === a.d ? 0.32 : 0.16} />
          <path d={a.line} fill="none" stroke={c} strokeWidth={selected === a.d ? 2.6 : 2} strokeLinejoin="round" />
          {st?.length > 1 && a.d > 0 && <line x1={a.x0} x2={a.x0} y1={pt} y2={H - pb} stroke="#1f2a1d" strokeOpacity=".18" strokeDasharray="3 4" />}
        </g>;
      })}
      {hx != null && <g pointerEvents="none">
        <line x1={hx} x2={hx} y1={pt} y2={H - pb} stroke="#1f2a1d" strokeOpacity=".5" />
        <circle cx={hx} cy={g.Y(v.ele[hoverIdx])} r="5" fill="#5a56cc" stroke="#fff" strokeWidth="2" />
      </g>}
    </svg>
    {hx != null && !compact && <div style={{ position: 'absolute', left: Math.min(Math.max(hx - 60, 0), W - 120), top: 0, width: 120, textAlign: 'center', fontSize: 12, background: '#fff', borderRadius: 8, padding: '2px 6px', boxShadow: 'var(--shadow)', pointerEvents: 'none' }}>
      <b>{fmtN(v.ele[hoverIdx])} m</b> · {(v.kmAt(hoverIdx)).toFixed(1)} km
    </div>}
  </div>;
}
