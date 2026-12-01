import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Icon, TrailBadge, Loading, Contours } from '../components/ui.jsx';
import MapView from '../components/MapView.jsx';
import Profile from '../components/Profile.jsx';
import { byId } from '../data/trails.js';
import { ARTICLES } from '../data/journal.js';
import { useTrail, useIndex } from '../lib/hooks.js';
import { view, suggestCuts, stages, dayColor, fmtN, fmtH, nameAt, HUT_TYPES } from '../lib/geo.js';
import { ArticleCard } from './Home.jsx';
import { NotFound } from './Static.jsx';

export default function TrailPage() {
  const { id } = useParams(); const t = byId(id);
  const [d, err] = useTrail(t ? id : null); const [idx] = useIndex();
  const [days, setDays] = useState(t ? Math.round((t.days[0] + t.days[1]) / 2) : 7);
  const [hov, setHov] = useState(null), [sel, setSel] = useState(-1), [bedType, setBedType] = useState('');
  useEffect(() => { if (t) document.title = `${t.name} · Upward`; }, [t]);
  const v = useMemo(() => d && view(d), [d]);
  const plan = useMemo(() => v && suggestCuts(v, days), [v, days]);
  const st = useMemo(() => v && stages(v, plan.cuts), [v, plan]);
  if (!t) return <NotFound />;
  const beds = v ? v.huts.filter(h => !bedType || h.t === bedType) : [];
  const types = v ? [...new Set(v.huts.map(h => h.t))] : [];
  return <>
    <section style={{ position: 'relative', overflow: 'hidden', background: 'var(--mist-2)', borderBottom: '1px solid var(--line)' }}>
      <Contours seed={id.length * 13} opacity={0.4} />
      <div className="wrap" style={{ position: 'relative', padding: '40px 24px' }}>
        <Link to="/trails" className="link small"><Icon name="back" size={16} /> All trails</Link>
        <div className="row" style={{ gap: 28, marginTop: 18, alignItems: 'center' }}>
          <TrailBadge pts={idx?.[id]?.thumbPts} size={150} id={'tp' + id} />
          <div style={{ flex: '1 1 320px' }}>
            <div className="row small mute"><span>{t.flags.join(' ')}</span><span>{t.countries.join(' · ')}</span>{v?.loop && <span className="chip grey">Circuit</span>}<span className="chip">{t.difficulty}</span></div>
            <h1 style={{ fontSize: 'clamp(36px,5vw,56px)', margin: '8px 0 10px' }}>{t.name}</h1>
            <p className="lead" style={{ margin: 0 }}>{t.blurb}</p>
          </div>
        </div>
        <div className="stats" style={{ marginTop: 26, gap: 32 }}>
          <div className="stat"><b>{v ? v.km.toFixed(1) : '–'} km</b><span>distance</span></div>
          <div className="stat"><b>↑ {v ? fmtN(v.up) : '–'} m</b><span>ascent</span></div>
          <div className="stat"><b>↓ {v ? fmtN(v.down) : '–'} m</b><span>descent</span></div>
          <div className="stat"><b>{v ? fmtN(v.max) : '–'} m</b><span>highest point</span></div>
          <div className="stat"><b>{t.days[0] === t.days[1] ? t.days[0] : `${t.days[0]}–${t.days[1]}`}</b><span>days</span></div>
          <div className="stat"><b>{t.startName}{t.endName !== t.startName ? ` → ${t.endName}` : ''}</b><span>{v?.loop ? 'start and finish' : 'start → finish'}</span></div>
        </div>
      </div>
    </section>

    <section className="wrap" style={{ marginTop: 28 }}>
      {err && <p>Route data is unavailable right now.</p>}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ height: 'min(60vh, 520px)' }}>{v ? <MapView v={v} st={st} selected={sel} hoverIdx={hov} onHover={setHov} onSelectDay={setSel} /> : <Loading h="100%" />}</div>
        <div style={{ height: 190, padding: '10px 12px', borderTop: '1px solid var(--line)' }}><Profile v={v} st={st} selected={sel} hoverIdx={hov} onHover={setHov} onSelect={setSel} /></div>
      </div>
    </section>

    <section className="section" style={{ paddingTop: 48 }}>
      <div className="wrap" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))', gap: 48, alignItems: 'start' }}>
        <div>
          <h2 style={{ fontSize: 32 }}>About the trail</h2>
          {t.about.map((p, i) => <p key={i} style={{ marginTop: i ? 0 : 16 }}>{p}</p>)}
          <h3 style={{ marginTop: 28 }}>Highlights</h3>
          <ul style={{ paddingLeft: 20 }}>{t.highlights.map(h => <li key={h}>{h}</li>)}</ul>
          <div className="card" style={{ marginTop: 24, background: 'var(--mist-2)', boxShadow: 'none' }}>
            <div className="row" style={{ gap: 28 }}><div className="stat"><b style={{ fontSize: 16 }}>{t.season}</b><span>best season</span></div><div className="stat"><b style={{ fontSize: 16 }}>{v ? fmtN(v.huts.length) : '–'}</b><span>places to stay mapped</span></div></div>
          </div>
        </div>
        <div>
          <div className="row between"><h2 style={{ fontSize: 32 }}>Suggested itinerary</h2>
            <div className="row" style={{ gap: 6 }}><button className="iconbtn" aria-label="One day fewer" onClick={() => setDays(n => Math.max(1, n - 1))}><Icon name="minus" /></button><b className="num" style={{ minWidth: 70, textAlign: 'center' }}>{days} days</b><button className="iconbtn" aria-label="One day more" onClick={() => setDays(n => Math.min(30, n + 1))}><Icon name="plus" /></button></div></div>
          <div style={{ marginTop: 16 }}>
            {st ? st.map((s, k) => <div key={k} className={'daycard' + (sel === k ? ' on' : '')}>
              <div className="top" onClick={() => setSel(sel === k ? -1 : k)}><i className="bar" style={{ background: dayColor(k) }} />
                <div><div className="route">Day {k + 1}: {k === 0 ? t.startName : (plan.beds[k - 1] || nameAt(v, s.i0, 25) || `km ${s.from.toFixed(0)}`)} → {k === st.length - 1 ? t.endName : (plan.beds[k] || nameAt(v, s.i1, 25) || `km ${s.to.toFixed(0)}`)}</div><div className="sub">{fmtH(s.hours)} walking · high point {fmtN(s.hi)} m</div></div>
                <div className="nums"><b>{s.km.toFixed(1)} km</b><br />↑{fmtN(s.up)} ↓{fmtN(s.down)}</div></div>
            </div>) : <Loading h={300} />}
          </div>
          <Link to={`/planner/${id}?days=${days}`} className="btn lg" style={{ width: '100%', marginTop: 12 }}>Plan this trail <Icon name="arrow" /></Link>
          <p className="tiny mute" style={{ marginTop: 8 }}>Stages snap to the nearest mapped bed or village. Walking times follow DIN 33466.</p>
        </div>
      </div>
    </section>

    <section className="section bg-mist" style={{ paddingTop: 56 }}>
      <div className="wrap">
        <div className="row between" style={{ alignItems: 'end' }}><h2 style={{ fontSize: 32 }}>Where to stay</h2>
          <select aria-label="Filter by type" value={bedType} onChange={e => setBedType(e.target.value)} style={{ width: 'auto' }}><option value="">All types ({v?.huts.length || 0})</option>{types.map(ty => <option key={ty} value={ty}>{HUT_TYPES[ty] || ty} ({v.huts.filter(h => h.t === ty).length})</option>)}</select></div>
        <div className="grid" style={{ marginTop: 20, gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))' }}>
          {beds.slice(0, 60).map((h, k) => <div key={k} className="card" style={{ padding: 16 }}>
            <div className="row between"><b>{h.n}</b><span className="chip grey">km {v.kmAt(h.i).toFixed(0)}</span></div>
            <div className="small mute">{HUT_TYPES[h.t] || h.t}{h.ele ? ` · ${fmtN(h.ele)} m` : ''} · {h.off < 100 ? 'on route' : `${(h.off / 1000).toFixed(1)} km off`}</div>
            {h.web && <a className="link small" href={h.web.startsWith('http') ? h.web : 'https://' + h.web} target="_blank" rel="noopener noreferrer">Website ↗</a>}
          </div>)}
        </div>
        {beds.length > 60 && <p className="mute small" style={{ marginTop: 12 }}>Showing 60 of {beds.length}. All of them are on the map in the planner.</p>}
        <p className="tiny mute" style={{ marginTop: 16 }}>Accommodation from OpenStreetMap. Check opening dates and book directly with each host. <Link to="/hosts" className="link">Run one of these? List it.</Link></p>
      </div>
    </section>

    {ARTICLES.some(a => a.trail === id) && <section className="section"><div className="wrap"><h2 style={{ fontSize: 32, marginBottom: 20 }}>From the journal</h2><div className="grid">{ARTICLES.filter(a => a.trail === id).map(a => <ArticleCard key={a.slug} a={a} idx={idx} />)}</div></div></section>}
  </>;
}
