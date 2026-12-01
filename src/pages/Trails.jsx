import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon, useNetlifyForm, Loading } from '../components/ui.jsx';
import { TrailCard } from './Home.jsx';
import { TRAILS, REGIONS } from '../data/trails.js';
import { useIndex } from '../lib/hooks.js';
const OverviewMap = lazy(() => import('../components/OverviewMap.jsx'));

export default function Trails({ picker = false }) {
  const [idx, err] = useIndex();
  const nav = useNavigate();
  const [q, setQ] = useState(''), [len, setLen] = useState(''), [sort, setSort] = useState('popular'), [diff, setDiff] = useState('');
  const pick = useCallback(id => nav(picker ? `/planner/${id}` : `/trails/${id}`), [nav, picker]);
  const list = useMemo(() => {
    let L = TRAILS.filter(t => {
      const s = (t.name + ' ' + t.countries.join(' ') + ' ' + t.short).toLowerCase();
      if (q && !s.includes(q.toLowerCase())) return false;
      if (len === 'short' && t.days[0] > 5) return false;
      if (len === 'mid' && (t.days[1] < 6 || t.days[0] > 11)) return false;
      if (len === 'long' && t.days[1] < 12) return false;
      if (diff && !t.difficulty.toLowerCase().includes(diff)) return false;
      return true;
    });
    if (sort !== 'popular') L = [...L].sort((a, b) => sort === 'name' ? a.name.localeCompare(b.name) : (idx?.[b.id]?.[sort] || 0) - (idx?.[a.id]?.[sort] || 0));
    return L;
  }, [q, len, sort, diff, idx]);
  return <>
    <section style={{ position: 'relative', height: 'min(46vh, 420px)', background: 'var(--mist)' }}>
      <Suspense fallback={null}>{idx && <OverviewMap trails={TRAILS} idx={idx} onPick={pick} />}</Suspense>
    </section>
    <section className="section" style={{ paddingTop: 40 }}>
      <div className="wrap">
        <h1 style={{ fontSize: 'clamp(36px,5vw,52px)' }}>{picker ? <>Choose a trail <span className="hl">to plan</span></> : 'Hiking trails'}</h1>
        <p className="lead" style={{ marginTop: 10 }}>{picker ? 'Pick a route and we will split it into days with beds at the end of each one. You can change everything afterwards.' : 'Multi-day routes from around the world, with real routes and elevation from OpenStreetMap.'}</p>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 200px), 1fr))', margin: '28px 0 8px' }}>
          <div><label htmlFor="q">Search</label><input id="q" value={q} onChange={e => setQ(e.target.value)} placeholder="Trail or country" /></div>
          <div><label htmlFor="len">Length</label><select id="len" value={len} onChange={e => setLen(e.target.value)}><option value="">Any length</option><option value="short">Up to 5 days</option><option value="mid">6 to 11 days</option><option value="long">12 days or more</option></select></div>
          <div><label htmlFor="diff">Difficulty</label><select id="diff" value={diff} onChange={e => setDiff(e.target.value)}><option value="">Any</option><option value="easy">Easy</option><option value="moderate">Moderate</option><option value="challenging">Challenging</option></select></div>
          <div><label htmlFor="sort">Sort by</label><select id="sort" value={sort} onChange={e => setSort(e.target.value)}><option value="popular">Popular</option><option value="name">Name</option><option value="km">Distance</option><option value="up">Ascent</option></select></div>
        </div>
        {err && <p className="mute">Trail data could not be loaded. Please refresh.</p>}
        {!idx && !err && <div className="grid" style={{ marginTop: 24 }}>{[1, 2, 3].map(k => <Loading key={k} h={380} />)}</div>}
        {idx && REGIONS.map(r => { const g = list.filter(t => t.region === r); if (!g.length) return null; return <div key={r} style={{ marginTop: 40 }}>
          <h2 style={{ fontSize: 28, marginBottom: 18 }}>{r} <span className="mute" style={{ fontSize: 20 }}>({g.length})</span></h2>
          <div className="grid">{g.map((t, i) => <TrailCard key={t.id} t={t} s={idx[t.id]} i={i} to={picker ? `/planner/${t.id}` : undefined} cta={picker ? 'Plan this trail' : undefined} />)}</div>
        </div>; })}
        {idx && !list.length && <p className="mute" style={{ marginTop: 32 }}>No trails match those filters.</p>}
        <RequestTrail />
      </div>
    </section>
  </>;
}

function RequestTrail() {
  const [state, submit] = useNetlifyForm('trail-request');
  const [trail, setTrail] = useState(''), [email, setEmail] = useState('');
  return <div id="request" className="panel" style={{ marginTop: 64 }}>
    <div className="split">
      <div><h2 style={{ fontSize: 32 }}>Missing a trail?</h2><p className="mute" style={{ marginTop: 10 }}>Tell us which route to map next. We add the most-requested ones first.</p></div>
      {state === 'sent' ? <p><b>Thanks!</b> We've noted your request.</p> :
        <form onSubmit={e => { e.preventDefault(); submit({ trail, email }); }} className="stack">
          <div><label htmlFor="rt">Trail name</label><input id="rt" required value={trail} onChange={e => setTrail(e.target.value)} placeholder="e.g. Kungsleden" /></div>
          <div><label htmlFor="re">Email (optional, to hear when it's added)</label><input id="re" type="email" value={email} onChange={e => setEmail(e.target.value)} /></div>
          <button className="btn" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Request this trail'} <Icon name="arrow" size={16} /></button>
          {state === 'error' && <p className="small" style={{ color: '#b42318' }}>That didn't go through. Please try again.</p>}
        </form>}
    </div>
  </div>;
}
