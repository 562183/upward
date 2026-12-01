import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Contours, Icon, TrailBadge } from '../components/ui.jsx';
import Profile from '../components/Profile.jsx';
import { TRAILS, byId } from '../data/trails.js';
import { ARTICLES } from '../data/journal.js';
import { useIndex, useTrail } from '../lib/hooks.js';
import { view, suggestCuts, stages, dayColor, fmtN, fmtH, nameAt, bedsNear, HUT_TYPES } from '../lib/geo.js';

const POPULAR = ['tmb', 'whw', 'av1', 'potb', 'gr20', 'lau', 'tmr', 'cot'];
const EXAMPLES = [['tmb', 10], ['whw', 7], ['av1', 9]];
const days = t => t.days[0] === t.days[1] ? `${t.days[0]}` : `${t.days[0]}–${t.days[1]}`;

export function TrailCard({ t, s, i = 0, to, cta = 'See the trail' }) {
  return <Link to={to || `/trails/${t.id}`} className="card trailcard">
    <TrailBadge pts={s?.thumbPts} id={t.id + i} />
    <h3>{t.name}</h3>
    <div className="row meta"><span>{t.flags.join(' ')}</span><span>{t.countries.join(' · ')}</span>{s?.loop && <span className="chip grey">Circuit</span>}</div>
    <div className="stats">
      <div className="stat"><b>{s ? Math.round(s.km) : '–'}</b><span>km</span></div>
      <div className="stat"><b>{s ? fmtN(s.up) : '–'}</b><span>m ascent</span></div>
      <div className="stat"><b>{days(t)}</b><span>days</span></div>
    </div>
    <span className="link small">{cta} <Icon name="arrow" size={16} /></span>
  </Link>;
}

function HeroDemo() {
  window.__crumb?.('render HeroDemo');
  const [d] = useTrail('tmb');
  const v = useMemo(() => d && view(d), [d]);
  const plan = useMemo(() => v && suggestCuts(v, 10), [v]);
  const st = useMemo(() => v && stages(v, plan.cuts), [v, plan]);
  const [sel, setSel] = useState(1), [hov, setHov] = useState(null);
  return <div className="card" style={{ padding: 0, overflow: 'hidden', maxWidth: 980, margin: '0 auto', boxShadow: 'var(--shadow-lg)', borderRadius: 28, textAlign: 'left' }}>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))' }}>
      <div style={{ padding: 22, borderRight: '1px solid var(--line)', background: 'var(--mist-2)' }}>
        <div className="row between"><div><b style={{ fontSize: 18 }}>10-day Tour du Mont Blanc</b><div className="small mute">From Les Houches, anticlockwise</div></div><span className="chip">Example</span></div>
        <div className="stats" style={{ margin: '16px 0' }}>
          <div className="stat"><b>{v ? v.km.toFixed(1) : '–'}</b><span>km</span></div>
          <div className="stat"><b>↑{v ? fmtN(v.up) : '–'}</b><span>m</span></div>
          <div className="stat"><b>↓{v ? fmtN(v.down) : '–'}</b><span>m</span></div>
        </div>
        <div style={{ maxHeight: 300, overflow: 'auto', display: 'grid', gap: 8 }}>
          {st ? st.map((s, k) => <button key={k} onClick={() => setSel(k)} className="daycard" style={{ margin: 0, textAlign: 'left', cursor: 'pointer', borderColor: sel === k ? 'var(--green-3)' : undefined, background: '#fff' }}>
            <div className="top"><i className="bar" style={{ background: dayColor(k) }} /><div><div className="route">Day {k + 1} · {plan.beds[k] || nameAt(v, s.i1, 25) || `km ${s.to.toFixed(0)}`}</div><div className="sub">{fmtH(s.hours)} walking</div></div>
              <div className="nums"><b>{s.km.toFixed(1)} km</b><br />↑{fmtN(s.up)} ↓{fmtN(s.down)}</div></div>
          </button>) : Array.from({ length: 5 }, (_, k) => <div key={k} className="skeleton" style={{ height: 58 }} />)}
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateRows: 'auto 1fr', minHeight: 360 }}>
        <div style={{ padding: '18px 18px 0' }}>
          {st && <><div className="row between"><b>Day {sel + 1}</b><span className="small mute">{st[sel].km.toFixed(1)} km · ↑{fmtN(st[sel].up)} m · ↓{fmtN(st[sel].down)} m · {fmtH(st[sel].hours)}</span></div>
            <div className="small mute" style={{ marginTop: 4 }}>Beds near the end: {bedsNear(v, st[sel].i1, 1.5).slice(0, 3).map(h => h.n).join(', ') || 'none mapped'}</div></>}
        </div>
        <div style={{ padding: '6px 10px 8px', minHeight: 220 }}><Profile v={v} st={st} selected={sel} hoverIdx={hov} onHover={setHov} onSelect={k => setSel(k < 0 ? sel : k)} /></div>
      </div>
    </div>
    <div className="row between" style={{ padding: '14px 22px', borderTop: '1px solid var(--line)' }}>
      <span className="small mute">Real route and elevation from OpenStreetMap. Click a day or the profile.</span>
      <Link to="/planner/tmb?days=10" className="btn sm">Open the full plan <Icon name="arrow" size={16} /></Link>
    </div>
  </div>;
}

function PhoneApp({ v }) {
  return <div className="phone"><div className="screen">
    <svg viewBox="0 0 300 640" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="300" height="640" fill="#e8efe3" />
      {[60, 110, 160, 210, 260, 310].map((r, i) => <ellipse key={r} cx={120 + i * 8} cy={260} rx={r * 1.3} ry={r} fill="none" stroke="#c9d9bd" />)}
      <path d="M60 520 C 90 440, 170 430, 150 360 S 200 240, 230 160" fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" />
      <path d="M60 520 C 90 440, 170 430, 150 360" fill="none" stroke="#22a39f" strokeWidth="6" strokeLinecap="round" />
      <path d="M150 360 S 200 240, 230 160" fill="none" stroke="#7b61ff" strokeWidth="6" strokeLinecap="round" strokeDasharray="1 0" />
      <circle cx="150" cy="360" r="11" fill="#5a56cc" stroke="#fff" strokeWidth="4" />
      <circle cx="150" cy="360" r="24" fill="#5a56cc" opacity=".15" />
      <rect x="14" y="56" width="272" height="96" rx="20" fill="#fff" />
      <text x="32" y="88" fontFamily="DM Sans" fontSize="13" fill="#6b7568">Day 3 · in progress</text>
      <text x="32" y="118" fontFamily="DM Sans" fontWeight="700" fontSize="24" fill="#1f2a1d">7.8 km</text>
      <text x="122" y="118" fontFamily="DM Sans" fontSize="14" fill="#6b7568">to tonight's hut</text>
      <text x="32" y="140" fontFamily="DM Sans" fontSize="13" fill="#215d00">↑ 420 m left · ETA 15:40</text>
      <rect x="14" y="520" width="272" height="100" rx="20" fill="#fff" />
      {v && (() => { const N = v.N, lo = v.min, hi = v.max; const path = v.ele.filter((_, i) => i % Math.ceil(N / 120) === 0).map((e, i, a) => `${i ? 'L' : 'M'}${30 + 240 * i / (a.length - 1)} ${600 - 50 * (e - lo) / (hi - lo)}`).join(''); return <path d={path} fill="none" stroke="#33820d" strokeWidth="2" />; })()}
      <text x="30" y="542" fontFamily="DM Sans" fontSize="12" fill="#6b7568">Elevation · whole route</text>
    </svg>
  </div></div>;
}

export default function Home() {
  window.__crumb?.('render Home');
  const [idx] = useIndex();
  const car = useRef(null);
  const [tmb] = useTrail('tmb');
  const v = useMemo(() => tmb && view(tmb), [tmb]);
  const totalBeds = idx ? Object.values(idx).reduce((a, t) => a + t.beds, 0) : null;
  const scrollBy = dir => car.current?.scrollBy({ left: dir * 300, behavior: 'smooth' });
  return <>
    {/* HERO */}
    <section className="hero">
      <Contours seed={11} opacity={0.55} />
      <div className="wrap center" style={{ position: 'relative' }}>
        <h1>Long hikes, planned <span className="hl">simply</span></h1>
        <p className="lead" style={{ margin: '18px auto 28px' }}>From the first idea to the final step: map the route, split it into days, find a bed for every night, weigh your pack and take it all on the trail.</p>
        <div className="row" style={{ justifyContent: 'center' }}><Link to="/trails" className="btn lg">Choose your trail <Icon name="arrow" /></Link></div>
        <p className="store-note" style={{ marginTop: 16 }}><Icon name="globe" size={16} /> Web <span>·</span> <Icon name="phone" size={16} /> iPhone and Android</p>
        <div style={{ margin: '48px 0 -1px' }}><HeroDemo /></div>
      </div>
    </section>

    {/* PROOF STRIP */}
    <section style={{ borderBlock: '1px solid var(--line)', background: '#fff' }}>
      <div className="wrap row" style={{ justifyContent: 'center', gap: 'clamp(24px,6vw,80px)', padding: '28px 24px' }}>
        <div className="stat center"><b>{TRAILS.length}</b><span>trails mapped</span></div>
        <div className="stat center"><b>{idx ? fmtN(Object.values(idx).reduce((a, t) => a + t.km, 0)) : '–'} km</b><span>of real route</span></div>
        <div className="stat center"><b>{totalBeds != null ? fmtN(totalBeds) : '–'}</b><span>beds along the way</span></div>
        <div className="stat center"><b>Free</b><span>no account needed</span></div>
      </div>
    </section>

    {/* POPULAR */}
    <section className="section">
      <div className="wrap">
        <span className="eyebrow">Start here</span>
        <div className="row between" style={{ alignItems: 'end', marginBottom: 24 }}>
          <h2>Popular trails</h2>
          <div className="row"><button className="iconbtn" aria-label="Previous trails" onClick={() => scrollBy(-1)}><Icon name="back" /></button><button className="iconbtn" aria-label="Next trails" onClick={() => scrollBy(1)}><Icon name="arrow" /></button><Link to="/trails" className="link">See all trails <Icon name="arrow" size={16} /></Link></div>
        </div>
        <div className="carousel" ref={car}>{POPULAR.map((id, i) => <TrailCard key={id} t={byId(id)} s={idx?.[id]} i={i} />)}</div>
      </div>
    </section>

    {/* TIMELINE */}
    <section className="section bg-soft" style={{ position: 'relative' }}>
      <div className="wrap">
        <div className="center" style={{ marginBottom: 56 }}><span className="eyebrow">The planner</span><h2>One plan, <span className="hl">every step of the way</span></h2></div>
        <div className="timeline">
          <Step n="1" c="#e0457b" eyebrow="Plan" title="Build it day by day" text="Lay out a day-by-day itinerary on a real topographic map. Drag where each day ends and the distance, climb and walking time update instantly."
            feats={[['list', 'Day-by-day itinerary', 'Split, merge and reshape days in seconds'], ['mountain', 'Elevation for every stage', 'Total ascent and descent, stage by stage'], ['sun', 'Weather for every day', 'The forecast at each stage end, for your dates']]}
            cta={['/trails', 'Choose your trail']}
            visual={<div className="card" style={{ height: 260, padding: 12 }}><Profile v={v} st={v ? stages(v, suggestCuts(v, 10).cuts) : null} compact /></div>} />
          <Step n="2" c="#f0a202" eyebrow="Stay" title="Find a bed for every night" text="Mountain huts, hostels, guesthouses and campsites from OpenStreetMap sit right on the map. Each day shows the beds near where it ends."
            feats={[['bed', 'Beds per stage', 'Huts and guesthouses within reach of each stage end'], ['map', 'On the map', 'Tap a hut for its height, distance off route and website']]}
            cta={['/planner/tmb?days=10', 'See beds on the TMB']}
            visual={<BedStack v={v} />} />
          <Step n="3" c="#22a39f" eyebrow="Pack" title="Weigh every gram" text="Build your gear list once. See base, worn and consumable weight, tick things off as you pack, and compare with a typical load."
            feats={[['scale', 'Gear list', 'Categories, weights and a packing checklist']]}
            cta={['/gear', 'Build your gear list']}
            visual={<GearMini />} />
          <Step n="4" c="#7b61ff" eyebrow="Walk" title="Take it on the trail" text="Your itinerary goes with you. Download the route as GPX for any GPS app today; the Upward app with offline maps and live progress is on its way."
            feats={[['wifi', 'Offline ready', 'GPX per day for your watch or phone'], ['users', 'Plan together', 'Share a link or invite your hiking partners to edit']]}
            cta={['/app', 'See everything the app will do']}
            visual={<div style={{ display: 'grid', placeItems: 'center' }}><PhoneApp v={v} /></div>} last />
        </div>
      </div>
    </section>

    {/* EXAMPLES */}
    <section className="section">
      <div className="wrap">
        <span className="eyebrow">Example itineraries</span>
        <div className="row between" style={{ alignItems: 'end' }}><div><h2>Don't start from a blank page</h2><p className="lead" style={{ marginTop: 12 }}>Open a complete day-by-day plan with stages and beds already worked out, then make it your own.</p></div></div>
        <div className="grid" style={{ marginTop: 32 }}>
          {EXAMPLES.map(([id, n]) => { const t = byId(id), s = idx?.[id]; return <div key={id} className="card">
            <div className="row" style={{ gap: 14 }}><TrailBadge pts={s?.thumbPts} size={56} id={'ex' + id} /><div><h3 style={{ fontSize: 18 }}>{n}-day {t.name}</h3><div className="small mute">{t.flags.join(' ')} {t.countries.join(' · ')}</div></div></div>
            <div className="stats" style={{ margin: '18px 0 14px' }}><div className="stat"><b>{s ? Math.round(s.km) : '–'}</b><span>km</span></div><div className="stat"><b>{s ? fmtN(s.up) : '–'}</b><span>m ascent</span></div><div className="stat"><b>{n}</b><span>days</span></div></div>
            <div className="tiny mute" style={{ textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 6 }}>Day by day</div>
            <div className="daystripe">{Array.from({ length: n }, (_, k) => <i key={k} style={{ background: dayColor(k) }} />)}</div>
            <Link to={`/planner/${id}?days=${n}`} className="link" style={{ marginTop: 16 }}>Open this plan <Icon name="arrow" size={16} /></Link>
          </div>; })}
        </div>
      </div>
    </section>

    {/* WHY */}
    <section className="section bg-mist" style={{ position: 'relative', overflow: 'hidden' }}>
      <Contours seed={3} opacity={0.35} />
      <div className="wrap center" style={{ position: 'relative' }}>
        <span className="eyebrow">Why Upward</span>
        <p className="quote">Planning a long hike shouldn't mean a dozen tabs, a spreadsheet and a guidebook. <span className="hl">One map should tell you where you'll sleep every night.</span></p>
        <Link to="/about" className="link">Our story <Icon name="arrow" size={16} /></Link>
      </div>
    </section>

    {/* HOSTS */}
    <section className="section">
      <div className="wrap split">
        <div className="card" style={{ maxWidth: 460, justifySelf: 'center', width: '100%' }}>
          <div className="row between"><span className="chip"><Icon name="badge" size={14} /> Verified host</span><span className="small mute">Sample listing</span></div>
          <h3 style={{ marginTop: 14 }}>Bunkhouse on the Way</h3>
          <div className="small mute">West Highland Way · end of day 4 · 200 m off route</div>
          <div className="stats" style={{ margin: '16px 0' }}><div className="stat"><b>£28</b><span>per bed</span></div><div className="stat"><b>24</b><span>beds</span></div><div className="stat"><b>Mar–Oct</b><span>open</span></div></div>
          <div className="row"><span className="chip grey">Drying room</span><span className="chip grey">Kitchen</span><span className="chip grey">Packed lunch</span></div>
        </div>
        <div>
          <span className="eyebrow">For accommodation managers</span>
          <h2>Hikers are already planning to stay near you</h2>
          <p className="lead" style={{ marginTop: 14 }}>List your hut, hostel or B&amp;B for free. Hikers see you on the exact stage where they need a bed, and book directly with you. We never take a commission.</p>
          <div className="row" style={{ margin: '18px 0 24px' }}><span className="chip"><Icon name="check" size={14} /> Free listing</span><span className="chip"><Icon name="check" size={14} /> Verified badge</span><span className="chip"><Icon name="check" size={14} /> No commission</span></div>
          <Link to="/hosts" className="btn">List your accommodation</Link>
        </div>
      </div>
    </section>

    {/* JOURNAL */}
    <section className="section bg-mist">
      <div className="wrap">
        <span className="eyebrow">From the journal</span>
        <div className="row between" style={{ alignItems: 'end', marginBottom: 28 }}><h2>Guides for the trail ahead</h2><Link to="/journal" className="link">Read the journal <Icon name="arrow" size={16} /></Link></div>
        <div className="grid">{ARTICLES.slice(0, 3).map(a => <ArticleCard key={a.slug} a={a} idx={idx} />)}</div>
      </div>
    </section>

    {/* CTA */}
    <section className="section" style={{ position: 'relative', overflow: 'hidden' }}>
      <Contours seed={21} opacity={0.45} />
      <div className="wrap center" style={{ position: 'relative' }}>
        <h2>It's free. <span className="hl">No account needed.</span></h2>
        <p className="lead" style={{ margin: '14px auto 26px' }}>Pick a trail and have a day-by-day plan in a couple of minutes. Sign up only if you want to save it across devices or plan with friends.</p>
        <Link to="/trails" className="btn lg">Choose your trail <Icon name="arrow" /></Link>
        <p className="mute" style={{ marginTop: 40 }}>Questions, feedback, a bug or a trail you'd like us to add? <Link to="/contact" className="link">Get in touch</Link></p>
      </div>
    </section>
  </>;
}

export function ArticleCard({ a, idx }) {
  const s = a.trail && idx?.[a.trail];
  return <Link to={`/journal/${a.slug}`} className="card" style={{ padding: 0, overflow: 'hidden' }}>
    <div style={{ height: 150, background: 'linear-gradient(135deg,#2f6a18,#5f8f45)', position: 'relative', display: 'grid', placeItems: 'center', overflow: 'hidden' }}>
      <Contours seed={a.slug.length * 7} color="#ffffff" opacity={0.18} density={6} />
      {s ? <TrailBadge pts={s.thumbPts} size={110} id={'a' + a.slug} bg={false} /> : <Icon name={a.tag === 'Gear' ? 'scale' : 'route'} size={48} stroke={1.4} style={{ color: '#fff', position: 'relative' }} />}
    </div>
    <div style={{ padding: 20 }}><span className="chip">{a.tag}</span><h3 style={{ fontSize: 19, margin: '10px 0 6px' }}>{a.title}</h3><p className="small mute" style={{ margin: 0 }}>{a.summary}</p></div>
  </Link>;
}

function Step({ n, c, eyebrow, title, text, feats, cta, visual, last }) {
  return <div className="tl-step" style={{ paddingBottom: last ? 0 : 80 }}>
    <span className="tl-dot" style={{ background: c }}>{n}</span>
    <div className="split" style={{ alignItems: 'center' }}>
      <div>{visual}</div>
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2 style={{ fontSize: 'clamp(28px,3.4vw,38px)' }}>{title}</h2>
        <p className="mute" style={{ margin: '14px 0 22px', maxWidth: '46ch' }}>{text}</p>
        <div className="stack">{feats.map(([ic, h, p]) => <div key={h} className="feat"><span className="ic"><Icon name={ic} /></span><div><h4>{h}</h4><p>{p}</p></div></div>)}</div>
        <Link to={cta[0]} className="link" style={{ marginTop: 22 }}>{cta[1]} <Icon name="arrow" size={16} /></Link>
      </div>
    </div>
  </div>;
}

function BedStack({ v }) {
  const beds = useMemo(() => v ? v.huts.filter(h => h.t === 'alpine_hut' || h.t === 'guest_house' || h.t === 'hostel').slice(0, 40).filter((_, i) => i % 6 === 0).slice(0, 4) : [], [v]);
  return <div className="stack" style={{ maxWidth: 440 }}>
    {(beds.length ? beds : Array.from({ length: 4 }, () => null)).map((h, k) => h ? <div key={k} className="card row" style={{ padding: 16, gap: 14, transform: `translateX(${k % 2 ? 24 : 0}px)` }}>
      <span className="ic" style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--soft)', color: 'var(--green)', display: 'grid', placeItems: 'center' }}><Icon name="bed" /></span>
      <div style={{ flex: 1 }}><b>{h.n}</b><div className="small mute">{HUT_TYPES[h.t]}{h.ele ? ` · ${fmtN(h.ele)} m` : ''} · km {v.kmAt(h.i).toFixed(0)}</div></div>
      <span className="chip" style={{ background: dayColor(k * 2) + '22', color: dayColor(k * 2) }}>Night {k * 2 + 1}</span>
    </div> : <div key={k} className="skeleton" style={{ height: 72 }} />)}
    <p className="tiny mute">Real places from OpenStreetMap on the Tour du Mont Blanc.</p>
  </div>;
}

function GearMini() {
  const base = 6.2, typical = 7.5, pos = Math.min(95, Math.max(5, (base - 3) / 9 * 100)), tpos = (typical - 3) / 9 * 100;
  return <div className="card" style={{ padding: 26 }}>
    <div className="row" style={{ gap: 28, alignItems: 'end' }}>
      <div><div className="tiny mute" style={{ textTransform: 'uppercase', letterSpacing: '.06em' }}>Base weight</div><div style={{ fontSize: 40, fontWeight: 700, color: 'var(--green)', letterSpacing: '-.02em' }}>{base} kg</div></div>
      <div className="stat"><b>1.4 kg</b><span>worn</span></div><div className="stat"><b>2.2 kg</b><span>consumable</span></div>
    </div>
    <div className="row between small mute" style={{ marginTop: 16 }}><span>vs a typical hut-to-hut pack</span><span className="chip">Lighter than typical</span></div>
    <div className="meter"><em style={{ left: tpos + '%' }} /><i style={{ left: pos + '%' }} /></div>
    <div className="row between tiny mute"><span>Ultralight</span><span>Typical</span><span>Heavy</span></div>
    <p className="tiny mute" style={{ marginTop: 14 }}>Sample list.</p>
  </div>;
}
