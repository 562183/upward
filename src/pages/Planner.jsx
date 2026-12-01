import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Icon, Loading, useToast } from '../components/ui.jsx';
import MapView from '../components/MapView.jsx';
import Profile from '../components/Profile.jsx';
import { byId } from '../data/trails.js';
import { loadTrail, view, suggestCuts, stages, dayColor, fmtN, fmtH, nameAt, bedsNear, HUT_TYPES, round1, toGPX } from '../lib/geo.js';
import { weatherFor, describe } from '../lib/weather.js';
import { getPlan, savePlan, getShared, decodeShare, encodeShare, hasBackend, useSession, setPublic, listMembers, addMember, removeMember } from '../lib/store.js';

const addDays = (s, n) => { if (!s) return null; const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const fmtDate = s => s ? new Date(s + 'T12:00:00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : null;

export default function Planner() {
  const { trailId, planId, code, shareId } = useParams();
  const [sp] = useSearchParams(); const nav = useNavigate(); const toast = useToast(); const session = useSession();
  const [plan, setPlan] = useState(null), [data, setData] = useState(null), [err, setErr] = useState(null);
  const [readOnly, setReadOnly] = useState(false), [saved, setSaved] = useState(true), [saving, setSaving] = useState(false);
  const [sel, setSel] = useState(-1), [hov, setHov] = useState(null), [tab, setTab] = useState('days'), [showHuts, setShowHuts] = useState(true), [fitKey, setFitKey] = useState(0);
  const listRef = useRef(null);

  // ---- load ----
  useEffect(() => {
    let alive = true; setErr(null); setPlan(null);
    (async () => {
      let p = null, ro = false;
      if (planId) { p = await getPlan(planId); if (!p) throw new Error('This plan was not found. It may be saved in another browser or account.'); }
      else if (code) { p = decodeShare(code); if (!p) throw new Error('This share link is not valid.'); p.title ||= 'Shared plan'; ro = false; }
      else if (shareId) { p = await getShared(shareId); if (!p) throw new Error('This plan is private or no longer shared.'); ro = true; }
      else if (trailId) {
        const t = byId(trailId); if (!t) throw new Error('Unknown trail.');
        const d = await loadTrail(trailId), v = view(d), n = Math.max(1, Math.min(40, parseInt(sp.get('days')) || Math.round((t.days[0] + t.days[1]) / 2)));
        const s = suggestCuts(v, n);
        p = { title: `${n}-day ${t.name}`, trailId, start: '', reverse: false, cuts: s.cuts, beds: s.beds, notes: {} };
      }
      const d = await loadTrail(p.trailId);
      if (!alive) return;
      setData(d); setPlan(p); setReadOnly(ro); setSaved(!!p.id);
    })().catch(e => alive && setErr(e.message || 'Something went wrong'));
    return () => { alive = false; };
  }, [trailId, planId, code, shareId, sp]);

  const t = plan && byId(plan.trailId);
  const v = useMemo(() => data && view(data, plan?.reverse), [data, plan?.reverse]);
  const st = useMemo(() => v && plan && stages(v, plan.cuts), [v, plan?.cuts]);
  useEffect(() => { if (plan) document.title = `${plan.title} · Upward`; }, [plan?.title]);

  // ---- editing ----
  const edit = useCallback(fn => { if (readOnly) return; setPlan(p => ({ ...fn(p) })); setSaved(false); }, [readOnly]);
  const setCut = useCallback((k, km) => edit(p => {
    const c = [...p.cuts], lo = (c[k - 1] || 0) + 0.5, hi = c[k + 1] - 0.5;
    if (hi <= lo) return p;
    c[k] = round1(Math.min(hi, Math.max(lo, km)));
    const beds = { ...p.beds }; delete beds[k];
    return { ...p, cuts: c, beds };
  }), [edit]);
  const onMoveCut = useCallback((k, i) => { setCut(k, v.kmAt(i)); const b = bedsNear(v, i, 0.6)[0]; if (b) edit(p => ({ ...p, beds: { ...p.beds, [k]: b.n } })); }, [setCut, v, edit]);
  const shiftBeds = (beds, from, delta) => { const out = {}; for (const [k, b] of Object.entries(beds)) { const n = +k; out[n >= from ? n + delta : n] = b; } return out; };
  const splitDay = k => edit(p => { const a = p.cuts[k - 1] || 0, b = p.cuts[k]; if (b - a < 2) return p; const c = [...p.cuts]; c.splice(k, 0, round1((a + b) / 2)); return { ...p, cuts: c, beds: shiftBeds(p.beds, k, 1), notes: shiftBeds(p.notes, k + 1, 1) }; });
  const mergeNext = k => edit(p => { if (k >= p.cuts.length - 1) return p; const c = [...p.cuts]; c.splice(k, 1); const beds = { ...p.beds }; delete beds[k]; return { ...p, cuts: c, beds: shiftBeds(beds, k + 1, -1) }; });
  const resplit = n => edit(p => { const s = suggestCuts(v, n); return { ...p, cuts: s.cuts, beds: s.beds, title: p.title.replace(/^\d+-day/, `${n}-day`) }; });
  const reverse = () => edit(p => { const vv = view(data, !p.reverse); const s = suggestCuts(vv, p.cuts.length); return { ...p, reverse: !p.reverse, cuts: s.cuts, beds: s.beds }; });
  const endDayAt = h => {
    const km = v.kmAt(h.i); let k = 0, bd = 1e9; plan.cuts.slice(0, -1).forEach((c, j) => { if (Math.abs(c - km) < bd) { bd = Math.abs(c - km); k = j; } });
    if (plan.cuts.length < 2) return toast('Add a day first');
    setCut(k, km); edit(p => ({ ...p, beds: { ...p.beds, [k]: h.n } })); setSel(k); setTab('days'); toast(`Day ${k + 1} now ends at ${h.n}`);
  };

  // ---- saving ----
  const save = useCallback(async (silent) => {
    if (readOnly) return; setSaving(true);
    try {
      const rec = await savePlan(plan); setSaved(true);
      if (!plan.id || plan.id !== rec.id) { setPlan(p => ({ ...p, id: rec.id, remote: rec.remote, shareId: rec.shareId, isPublic: rec.isPublic })); nav(`/plan/${rec.id}`, { replace: true }); }
      if (!silent) toast(session ? 'Saved to your account' : 'Saved in this browser');
    } catch (e) { toast('Could not save: ' + (e.message || 'error')); }
    setSaving(false);
  }, [plan, readOnly, nav, toast, session]);
  useEffect(() => { if (!plan?.id || saved || readOnly) return; const h = setTimeout(() => save(true), 1200); return () => clearTimeout(h); }, [plan, saved, readOnly, save]);
  useEffect(() => { const f = e => { if (!saved && !plan?.id && plan) { e.preventDefault(); e.returnValue = ''; } }; addEventListener('beforeunload', f); return () => removeEventListener('beforeunload', f); }, [saved, plan]);

  const downloadGPX = () => {
    const blob = new Blob([toGPX(v, st, plan.title)], { type: 'application/gpx+xml' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = plan.title.replace(/[^\w-]+/g, '-') + '.gpx'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  useEffect(() => { if (sel >= 0) listRef.current?.querySelector(`[data-day="${sel}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [sel]);

  if (err) return <div className="wrap section center"><h2>Hmm.</h2><p className="lead" style={{ margin: '12px auto 24px' }}>{err}</p><Link to="/planner" className="btn">Choose a trail</Link></div>;
  if (!plan || !v) return <div className="planner"><div className="pl-side" style={{ padding: 20 }}><Loading h={120} /><div style={{ height: 16 }} /><Loading h={400} /></div><div className="pl-main"><Loading h="100%" /></div></div>;

  const endName = (k) => k === st.length - 1 && !v.reverse ? t.endName : k === st.length - 1 ? t.startName : (plan.beds[k] || nameAt(v, st[k].i1, 25) || `km ${st[k].to.toFixed(1)}`);
  const startName = (k) => k === 0 ? (v.reverse ? t.endName : t.startName) : endName(k - 1);

  return <div className="planner">
    <aside className="pl-side">
      <div className="pl-head">
        <div className="row between"><Link to={`/trails/${t.id}`} className="link small"><Icon name="back" size={16} /> {t.name}</Link>
          <div className="row" style={{ gap: 6 }}>
            {readOnly ? <button className="btn sm" onClick={() => { setReadOnly(false); setPlan(p => ({ ...p, id: undefined, remote: false, title: p.title + ' (copy)' })); setSaved(false); }}>Copy to my plans</button>
              : <button className="btn sm" onClick={() => save(false)} disabled={saving || (saved && plan.id)}>{saving ? 'Saving…' : saved && plan.id ? <><Icon name="check" size={16} /> Saved</> : 'Save plan'}</button>}
          </div>
        </div>
        <input aria-label="Plan name" value={plan.title} readOnly={readOnly} onChange={e => edit(p => ({ ...p, title: e.target.value }))} style={{ border: 0, padding: '6px 0', fontSize: 22, fontWeight: 600, letterSpacing: '-.01em', minHeight: 0, boxShadow: 'none' }} />
        <div className="stats" style={{ gap: 18, margin: '4px 0 12px' }}>
          <div className="stat"><b>{v.km.toFixed(1)}</b><span>km</span></div>
          <div className="stat"><b>↑{fmtN(v.up)}</b><span>m</span></div>
          <div className="stat"><b>↓{fmtN(v.down)}</b><span>m</span></div>
          <div className="stat"><b>{fmtH(st.reduce((a, s) => a + s.hours, 0)).replace('h', ' h ')}</b><span>walking</span></div>
        </div>
        {!readOnly && <div className="row" style={{ gap: 8 }}>
          <input type="date" aria-label="Start date" value={plan.start || ''} onChange={e => edit(p => ({ ...p, start: e.target.value }))} style={{ flex: '1 1 140px', minHeight: 40, padding: '6px 10px' }} />
          <div className="row" style={{ gap: 4 }}><button className="iconbtn" aria-label="One day fewer" title="Fewer days" onClick={() => st.length > 1 && resplit(st.length - 1)}><Icon name="minus" /></button><b className="num" style={{ minWidth: 58, textAlign: 'center', fontSize: 14 }}>{st.length} days</b><button className="iconbtn" aria-label="One day more" title="More days" onClick={() => resplit(st.length + 1)}><Icon name="plus" /></button></div>
          <button className="iconbtn" aria-label="Walk in the other direction" title={v.reverse ? 'Walking in reverse. Switch back' : 'Walk in the other direction'} onClick={reverse} style={v.reverse ? { background: 'var(--soft)', color: 'var(--green)' } : null}><Icon name="swap" /></button>
        </div>}
        {plan.start && <div className="small mute" style={{ marginTop: 8 }}>{fmtDate(plan.start)} → {fmtDate(addDays(plan.start, st.length - 1))}</div>}
        <div className="tabs" style={{ marginTop: 12 }} role="tablist">
          {[['days', 'Days'], ['beds', `Beds (${v.huts.length})`], ['share', 'Share & export']].map(([k, l]) => <button key={k} role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}
        </div>
      </div>
      <div className="pl-days" ref={listRef}>
        {tab === 'days' && st.map((s, k) => <DayCard key={k} k={k} s={s} v={v} plan={plan} open={sel === k} onToggle={() => setSel(sel === k ? -1 : k)} readOnly={readOnly}
          from={startName(k)} to={endName(k)} date={addDays(plan.start, k)} last={k === st.length - 1}
          onBed={n => edit(p => ({ ...p, beds: { ...p.beds, [k]: n } }))} onNote={n => edit(p => ({ ...p, notes: { ...p.notes, [k]: n } }))}
          onShift={dk => setCut(k, plan.cuts[k] + dk)} onSplit={() => splitDay(k)} onMerge={() => mergeNext(k)} onHover={setHov} />)}
        {tab === 'beds' && <BedsList v={v} st={st} onPick={endDayAt} readOnly={readOnly} showHuts={showHuts} setShowHuts={setShowHuts} />}
        {tab === 'share' && <SharePanel plan={plan} setPlan={setPlan} save={save} onGPX={downloadGPX} toast={toast} session={session} readOnly={readOnly} />}
      </div>
    </aside>
    <div className="pl-main">
      <div className="pl-map"><MapView v={v} st={st} selected={sel} hoverIdx={hov} onHover={setHov} onMoveCut={readOnly ? undefined : onMoveCut} onSelectDay={setSel} showHuts={showHuts} fitKey={fitKey} /></div>
      <div className="pl-prof">
        <Profile v={v} st={st} selected={sel} hoverIdx={hov} onHover={setHov} onSelect={setSel} />
      </div>
    </div>
  </div>;
}

function DayCard({ k, s, v, plan, open, onToggle, from, to, date, last, onBed, onNote, onShift, onSplit, onMerge, onHover, readOnly }) {
  const [wx, setWx] = useState(null);
  useEffect(() => { let a = true; setWx(null); if (date) weatherFor(s.end, date).then(w => a && setWx(w)); return () => { a = false; }; }, [date, s.end[0], s.end[1]]);
  const near = useMemo(() => bedsNear(v, s.i1, 2.5).slice(0, 8), [v, s.i1]);
  const w = wx && describe(wx.code);
  return <div className={'daycard' + (open ? ' on' : '')} data-day={k} onMouseEnter={() => onHover(s.i1)} onMouseLeave={() => onHover(null)}>
    <div className="top" onClick={onToggle} role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && onToggle()} aria-expanded={open}>
      <i className="bar" style={{ background: dayColor(k) }} />
      <div>
        <div className="sub" style={{ color: dayColor(k), fontWeight: 600 }}>Day {k + 1}{date ? ` · ${fmtDate(date)}` : ''}</div>
        <div className="route">{from} → {to}</div>
        <div className="row" style={{ gap: 6, marginTop: 4 }}>
          <span className="sub">{fmtH(s.hours)}</span>
          {w && <span className="wx" title={`${w.label}${wx.kind !== 'forecast' ? ` (${wx.kind})` : ''}`}>{w.icon} {Math.round(wx.tmax)}° / {Math.round(wx.tmin)}°{wx.rain > 0.5 ? ` · ${wx.rain.toFixed(0)} mm` : ''}</span>}
        </div>
      </div>
      <div className="nums"><b>{s.km.toFixed(1)} km</b><br />↑{fmtN(s.up)} ↓{fmtN(s.down)}</div>
    </div>
    {open && <div className="body">
      <div className="stats" style={{ gap: 18, margin: '12px 0' }}>
        <div className="stat"><b style={{ fontSize: 16 }}>{fmtN(s.hi)} m</b><span>high point</span></div>
        <div className="stat"><b style={{ fontSize: 16 }}>{fmtN(s.lo)} m</b><span>low point</span></div>
        <div className="stat"><b style={{ fontSize: 16 }}>km {s.from.toFixed(1)}–{s.to.toFixed(1)}</b><span>along route</span></div>
      </div>
      {wx && <p className="small mute" style={{ margin: '0 0 10px' }}>{wx.kind === 'forecast' ? 'Forecast' : wx.kind === 'last year' ? 'Weather on this date last year' : 'Recorded weather'} at the day's end: {w.label.toLowerCase()}, {Math.round(wx.tmin)}–{Math.round(wx.tmax)}°C, {wx.rain.toFixed(1)} mm rain, wind up to {Math.round(wx.wind)} km/h.</p>}
      {!date && <p className="small mute" style={{ margin: '0 0 10px' }}>Set a start date to see weather for each day.</p>}
      {!last && <>
        <label htmlFor={`bed${k}`}>Bed for the night</label>
        <select id={`bed${k}`} disabled={readOnly} value={plan.beds[k] || ''} onChange={e => onBed(e.target.value)}>
          <option value="">{near.length ? 'Choose a place to stay' : 'No beds mapped within 2.5 km'}</option>
          {plan.beds[k] && !near.some(h => h.n === plan.beds[k]) && <option>{plan.beds[k]}</option>}
          {near.map(h => <option key={h.n + h.i} value={h.n}>{h.n} · {HUT_TYPES[h.t] || h.t}{Math.abs(h.i - s.i1) > 4 ? ` · ${(Math.abs(h.i - s.i1) * v.step / 1000).toFixed(1)} km ${h.i > s.i1 ? 'further' : 'earlier'}` : ''}</option>)}
        </select>
      </>}
      <label htmlFor={`note${k}`} style={{ marginTop: 12 }}>Notes</label>
      <textarea id={`note${k}`} rows={2} readOnly={readOnly} value={plan.notes?.[k] || ''} onChange={e => onNote(e.target.value)} placeholder="Booking reference, water, lunch stop…" />
      {!readOnly && <div className="row" style={{ marginTop: 12, gap: 6 }}>
        {!last && <><button className="btn ghost sm" onClick={() => onShift(-1)}>End 1 km earlier</button><button className="btn ghost sm" onClick={() => onShift(1)}>1 km later</button></>}
        <button className="btn ghost sm" onClick={onSplit} title="Split this day in two"><Icon name="split" size={16} /> Split</button>
        {!last && <button className="btn ghost sm" onClick={onMerge} title="Merge with the next day"><Icon name="merge" size={16} /> Merge with next</button>}
      </div>}
      {!readOnly && !last && <p className="tiny mute" style={{ marginTop: 8 }}>Tip: drag the numbered marker on the map to move where this day ends.</p>}
    </div>}
  </div>;
}

function BedsList({ v, st, onPick, readOnly, showHuts, setShowHuts }) {
  const [type, setType] = useState(''), [q, setQ] = useState('');
  const list = v.huts.filter(h => (!type || h.t === type) && (!q || h.n.toLowerCase().includes(q.toLowerCase())));
  const types = [...new Set(v.huts.map(h => h.t))];
  const dayOf = i => st.findIndex(s => i >= s.i0 && i <= s.i1);
  return <div>
    <div className="row" style={{ gap: 8, marginBottom: 10 }}>
      <input placeholder="Search beds" value={q} onChange={e => setQ(e.target.value)} style={{ flex: '1 1 160px', minHeight: 40 }} aria-label="Search beds" />
      <select value={type} onChange={e => setType(e.target.value)} style={{ flex: '1 1 120px', minHeight: 40 }} aria-label="Type"><option value="">All types</option>{types.map(t => <option key={t} value={t}>{HUT_TYPES[t] || t}</option>)}</select>
    </div>
    <label className="row small" style={{ fontWeight: 500, gap: 8, marginBottom: 12 }}><input type="checkbox" checked={showHuts} onChange={e => setShowHuts(e.target.checked)} style={{ width: 18, minHeight: 0 }} /> Show beds on the map</label>
    {list.map((h, j) => { const d = dayOf(h.i); return <div key={j} className="card" style={{ padding: 12, marginBottom: 8, boxShadow: 'none' }}>
      <div className="row between" style={{ alignItems: 'start' }}><div><b style={{ fontSize: 15 }}>{h.n}</b><div className="tiny mute">{HUT_TYPES[h.t] || h.t}{h.ele ? ` · ${fmtN(h.ele)} m` : ''} · km {v.kmAt(h.i).toFixed(1)}{h.off > 100 ? ` · ${(h.off / 1000).toFixed(1)} km off route` : ''}</div></div>
        {d >= 0 && <span className="chip" style={{ background: dayColor(d) + '22', color: dayColor(d) }}>Day {d + 1}</span>}</div>
      <div className="row" style={{ gap: 8, marginTop: 8 }}>
        {!readOnly && <button className="btn soft sm" onClick={() => onPick(h)}>End a day here</button>}
        {h.web && <a className="link small" href={h.web.startsWith('http') ? h.web : 'https://' + h.web} target="_blank" rel="noopener noreferrer">Website ↗</a>}
        {h.ph && <span className="tiny mute">{h.ph}</span>}
      </div>
    </div>; })}
    {!list.length && <p className="mute small">No beds match.</p>}
    <p className="tiny mute">From OpenStreetMap. Always confirm opening dates with the host.</p>
  </div>;
}

function SharePanel({ plan, setPlan, save, onGPX, toast, session, readOnly }) {
  const [members, setMembers] = useState([]), [email, setEmail] = useState('');
  const isOwner = plan.remote && session && plan.owner === session.user.id;
  useEffect(() => { if (isOwner && plan.id) listMembers(plan.id).then(setMembers).catch(() => {}); }, [isOwner, plan.id]);
  const copy = async (txt, msg) => { try { await navigator.clipboard.writeText(txt); toast(msg); } catch { prompt('Copy this link', txt); } };
  const link = `${location.origin}/s/${encodeShare(plan)}`;
  return <div className="stack">
    <div className="card" style={{ boxShadow: 'none' }}>
      <h4>Share a copy</h4><p className="small mute" style={{ margin: '4px 0 10px' }}>Anyone with this link can open the plan and save their own copy. No account needed.</p>
      <button className="btn sm" onClick={() => copy(link, 'Link copied')}><Icon name="copy" size={16} /> Copy link</button>
    </div>
    {hasBackend && <div className="card" style={{ boxShadow: 'none' }}>
      <h4>Plan together</h4>
      {!session ? <p className="small mute" style={{ margin: '4px 0 10px' }}><Link to="/login" className="link">Log in</Link> to invite hiking partners to edit this plan with you.</p>
        : !plan.remote ? <><p className="small mute" style={{ margin: '4px 0 10px' }}>Save the plan to your account first.</p><button className="btn sm" onClick={() => save(false)}>Save plan</button></>
          : !isOwner ? <p className="small mute">You're editing a plan someone shared with you.</p>
            : <>
              <p className="small mute" style={{ margin: '4px 0 10px' }}>People you invite can edit after logging in with that email address.</p>
              <form className="row" style={{ gap: 8 }} onSubmit={async e => { e.preventDefault(); try { await addMember(plan.id, email); setMembers(await listMembers(plan.id)); setEmail(''); toast('Invited. Send them the plan link.'); } catch (er) { toast(er.message); } }}>
                <input type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="friend@example.com" style={{ flex: '1 1 160px', minHeight: 40 }} aria-label="Email to invite" />
                <button className="btn sm">Invite</button>
              </form>
              {members.map(m => <div key={m.email} className="row between small" style={{ marginTop: 8 }}><span>{m.email}</span><button className="link" style={{ border: 0, background: 'none', cursor: 'pointer' }} onClick={async () => { await removeMember(plan.id, m.email); setMembers(await listMembers(plan.id)); }}>Remove</button></div>)}
              <div style={{ borderTop: '1px solid var(--line)', marginTop: 14, paddingTop: 12 }}>
                <label className="row small" style={{ gap: 8, fontWeight: 500 }}><input type="checkbox" checked={!!plan.isPublic} style={{ width: 18, minHeight: 0 }} onChange={async e => { try { const r = await setPublic(plan.id, e.target.checked); setPlan(p => ({ ...p, isPublic: r.isPublic, shareId: r.shareId })); } catch (er) { toast(er.message); } }} /> Public read-only link that stays up to date</label>
                {plan.isPublic && <button className="btn ghost sm" style={{ marginTop: 8 }} onClick={() => copy(`${location.origin}/p/${plan.shareId}`, 'Public link copied')}><Icon name="copy" size={16} /> Copy public link</button>}
              </div>
            </>}
    </div>}
    <div className="card" style={{ boxShadow: 'none' }}>
      <h4>Take it with you</h4><p className="small mute" style={{ margin: '4px 0 10px' }}>GPX with one track per day, for your watch or any GPS app. Or print the itinerary.</p>
      <div className="row" style={{ gap: 8 }}><button className="btn sm" onClick={onGPX}><Icon name="download" size={16} /> Download GPX</button><button className="btn ghost sm" onClick={() => window.print()}><Icon name="print" size={16} /> Print</button></div>
    </div>
    {!readOnly && !session && <p className="tiny mute">Plans are saved in this browser. {hasBackend && <><Link to="/login" className="link">Log in</Link> to keep them on every device.</>}</p>}
  </div>;
}
