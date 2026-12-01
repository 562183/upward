import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon, Loading, TrailBadge, useToast } from '../components/ui.jsx';
import { byId } from '../data/trails.js';
import { useIndex } from '../lib/hooks.js';
import { listPlans, deletePlan, useSession, hasBackend, ls } from '../lib/store.js';
import { loadTrail, view, stages, fmtN, fmtH, dayColor } from '../lib/geo.js';

export default function Plans() {
  const session = useSession(); const toast = useToast(); const [idx] = useIndex();
  const [plans, setPlans] = useState(null), [err, setErr] = useState(null), [cmp, setCmp] = useState([]), [stats, setStats] = useState({});
  useEffect(() => { listPlans().then(setPlans, e => setErr(e.message)); }, [session]);
  useEffect(() => { document.title = 'My plans · Upward'; const n = ls.get('plans_migrated', 0); if (n && session) { toast(`${n} plan${n > 1 ? 's' : ''} from this browser moved to your account`); ls.set('plans_migrated', 0); } }, [session, toast]);
  useEffect(() => {
    if (!plans) return;
    plans.forEach(p => loadTrail(p.trailId).then(d => { const st = stages(view(d, p.reverse), p.cuts); setStats(s => ({ ...s, [p.id]: { km: d.km, up: d.up, days: st.length, longest: Math.max(...st.map(x => x.km)), biggest: Math.max(...st.map(x => x.up)), hours: st.reduce((a, x) => a + x.hours, 0), maxH: Math.max(...st.map(x => x.hours)), st } })); }).catch(() => {}));
  }, [plans]);
  const del = async p => { if (!confirm(`Delete "${p.title}"? This can't be undone.`)) return; await deletePlan(p.id); setPlans(ps => ps.filter(x => x.id !== p.id)); setCmp(c => c.filter(x => x !== p.id)); toast('Plan deleted'); };
  const toggle = id => setCmp(c => c.includes(id) ? c.filter(x => x !== id) : [...c, id].slice(-3));
  const compared = useMemo(() => (plans || []).filter(p => cmp.includes(p.id)), [plans, cmp]);
  return <section className="section" style={{ paddingTop: 48 }}><div className="wrap">
    <div className="row between" style={{ alignItems: 'end' }}>
      <div><h1 style={{ fontSize: 'clamp(36px,5vw,52px)' }}>My plans</h1><p className="mute" style={{ marginTop: 8 }}>{session ? `Signed in as ${session.user.email}. Plans sync across your devices.` : hasBackend ? <>Saved in this browser. <Link to="/login" className="link">Log in</Link> to keep them on every device and plan with friends.</> : 'Saved in this browser.'}</p></div>
      <Link to="/planner" className="btn"><Icon name="plus" size={18} /> New plan</Link>
    </div>
    {err && <p style={{ color: '#b42318' }}>{err}</p>}
    {!plans && !err && <div className="grid" style={{ marginTop: 28 }}>{[1, 2].map(k => <Loading key={k} h={200} />)}</div>}
    {plans && !plans.length && <div className="panel center" style={{ marginTop: 32 }}><h2 style={{ fontSize: 30 }}>No plans yet</h2><p className="mute" style={{ margin: '10px 0 20px' }}>Choose a trail and we'll draft a day-by-day itinerary for you.</p><Link to="/planner" className="btn">Choose your trail</Link></div>}
    {plans?.length > 0 && <>
      <div className="grid" style={{ marginTop: 28 }}>
        {plans.map(p => { const t = byId(p.trailId), s = stats[p.id]; return <div key={p.id} className="card">
          <div className="row" style={{ gap: 14 }}><TrailBadge pts={idx?.[p.trailId]?.thumbPts} size={56} id={'pl' + p.id} /><div style={{ flex: 1 }}><Link to={`/plan/${p.id}`} style={{ textDecoration: 'none' }}><h3 style={{ fontSize: 18 }}>{p.title}</h3></Link><div className="small mute">{t?.name}{p.start ? ` · from ${new Date(p.start + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}` : ''}</div></div></div>
          {s && <><div className="stats" style={{ margin: '16px 0 10px' }}><div className="stat"><b>{s.days}</b><span>days</span></div><div className="stat"><b>{Math.round(s.km)}</b><span>km</span></div><div className="stat"><b>{s.longest.toFixed(1)}</b><span>longest day km</span></div></div>
            <div className="daystripe">{s.st.map((x, k) => <i key={k} style={{ background: dayColor(k), flex: x.km }} />)}</div></>}
          <div className="row between" style={{ marginTop: 16 }}>
            <label className="row small" style={{ gap: 6, fontWeight: 500, margin: 0 }}><input type="checkbox" checked={cmp.includes(p.id)} onChange={() => toggle(p.id)} style={{ width: 18, minHeight: 0 }} /> Compare</label>
            <div className="row" style={{ gap: 6 }}><Link to={`/plan/${p.id}`} className="btn sm">Open</Link>{(!p.remote || p.owner === session?.user.id) && <button className="iconbtn" aria-label={`Delete ${p.title}`} onClick={() => del(p)}><Icon name="trash" size={18} /></button>}</div>
          </div>
        </div>; })}
      </div>
      {compared.length > 1 && <div className="card" style={{ marginTop: 32 }}>
        <h2 style={{ fontSize: 26, marginBottom: 14 }}>Compare plans</h2>
        <div className="scroll-x"><table><thead><tr><th></th>{compared.map(p => <th key={p.id}>{p.title}</th>)}</tr></thead><tbody>
          {[['Days', s => s.days], ['Distance', s => `${s.km.toFixed(1)} km`], ['Average per day', s => `${(s.km / s.days).toFixed(1)} km`], ['Longest day', s => `${s.longest.toFixed(1)} km`], ['Biggest climb in a day', s => `${fmtN(s.biggest)} m`], ['Longest walking day', s => fmtH(s.maxH)], ['Total walking time', s => fmtH(s.hours)]].map(([l, f]) =>
            <tr key={l}><td className="mute">{l}</td>{compared.map(p => <td key={p.id} className="num">{stats[p.id] ? f(stats[p.id]) : '…'}</td>)}</tr>)}
        </tbody></table></div>
      </div>}
      {compared.length === 1 && <p className="small mute" style={{ marginTop: 16 }}>Tick one more plan to compare.</p>}
    </>}
  </div></section>;
}
