import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Contours, Icon, useNetlifyForm } from '../components/ui.jsx';
import { TRAILS } from '../data/trails.js';

const useTitle = t => useEffect(() => { document.title = `${t} · Upward`; }, [t]);
const Err = () => <p className="small" style={{ color: '#b42318' }}>That didn't go through. Please try again, or email hello@upward.example.</p>;

export function Hosts() {
  useTitle('For hosts');
  const [state, submit] = useNetlifyForm('host');
  const [f, setF] = useState({ property: '', trail: '', type: 'Mountain hut', email: '', website: '', beds: '', notes: '' });
  const set = k => e => setF(s => ({ ...s, [k]: e.target.value }));
  return <>
    <section className="hero" style={{ paddingBottom: 72 }}><Contours seed={5} opacity={0.5} />
      <div className="wrap center" style={{ position: 'relative' }}>
        <span className="eyebrow">For accommodation managers</span>
        <h1>Fill your beds with <span className="hl">hikers on their way</span></h1>
        <p className="lead" style={{ margin: '18px auto 28px' }}>Upward shows your hut, hostel or guesthouse on the exact stage where hikers need a bed. Listing is free, and bookings go straight to you.</p>
        <a href="#list" className="btn lg">List your accommodation <Icon name="arrow" /></a>
      </div>
    </section>
    <section className="section bg-mist"><div className="wrap">
      <div className="grid">
        {[['badge', 'Free, with a verified badge', 'No listing fee and no subscription. We check your details and mark your listing as verified.'], ['route', 'Seen at the right moment', 'Hikers planning a stage that ends near you see your place in that day\'s bed options.'], ['mail', 'No commission, ever', 'Hikers contact or book with you directly, on your terms. We don\'t sit in the middle.']].map(([i, h, p]) =>
          <div key={h} className="card"><span className="ic" style={{ width: 44, height: 44, borderRadius: 14, background: 'var(--soft)', color: 'var(--green)', display: 'grid', placeItems: 'center', marginBottom: 14 }}><Icon name={i} /></span><h3 style={{ fontSize: 19 }}>{h}</h3><p className="mute" style={{ marginTop: 8, marginBottom: 0 }}>{p}</p></div>)}
      </div>
    </div></section>
    <section className="section" id="list"><div className="wrap split" style={{ alignItems: 'start' }}>
      <div>
        <h2>How it works</h2>
        <div className="stack" style={{ marginTop: 24 }}>
          {['Tell us about your place: name, trail, bed types and how to book.', 'We verify the details, usually within a few working days.', 'Your listing goes live with a verified badge on the map and in the planner.', 'Update prices, season dates or photos any time by emailing us.'].map((s, i) =>
            <div key={i} className="feat"><span className="ic" style={{ fontWeight: 700 }}>{i + 1}</span><div><p style={{ color: 'var(--ink)', fontSize: 16 }}>{s}</p></div></div>)}
        </div>
        <h3 style={{ marginTop: 40 }}>Questions</h3>
        {[['Is it really free?', 'Yes. Upward is free for hikers and for hosts.'], ['My place is already on the map. Why list it?', 'Many places come from OpenStreetMap with only a name. A verified listing adds your booking details, season and facilities.'], ['Which trails can I list on?', 'Any trail on Upward. If yours isn\'t covered yet, tell us and we\'ll prioritise mapping it.']].map(([q, a]) =>
          <details key={q} style={{ borderBottom: '1px solid var(--line)', padding: '14px 0' }}><summary style={{ cursor: 'pointer', fontWeight: 600 }}>{q}</summary><p className="mute" style={{ margin: '10px 0 0' }}>{a}</p></details>)}
      </div>
      <div className="formcard">
        {state === 'sent' ? <div className="center" style={{ padding: '40px 0' }}><span className="chip" style={{ fontSize: 15 }}><Icon name="check" size={16} /> Received</span><h3 style={{ marginTop: 14 }}>Thanks, we'll be in touch soon.</h3><p className="mute">We'll email {f.email} once your listing is verified.</p></div> :
          <form onSubmit={e => { e.preventDefault(); submit(f); }}>
            <h3 style={{ marginBottom: 18 }}>List your accommodation</h3>
            <div className="field"><label htmlFor="hp">Accommodation name</label><input id="hp" required value={f.property} onChange={set('property')} /></div>
            <div className="field"><label htmlFor="ht">Trail it serves</label><select id="ht" required value={f.trail} onChange={set('trail')}><option value="">Choose a trail</option>{TRAILS.map(t => <option key={t.id}>{t.name}</option>)}<option>Another trail</option></select></div>
            <div className="split" style={{ gap: 16, alignItems: 'start', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 180px), 1fr))', marginTop: 16 }}>
              <div><label htmlFor="hy">Type</label><select id="hy" value={f.type} onChange={set('type')}>{['Mountain hut', 'Hostel or bunkhouse', 'Guesthouse or B&B', 'Hotel', 'Campsite'].map(o => <option key={o}>{o}</option>)}</select></div>
              <div><label htmlFor="hb">Number of beds</label><input id="hb" inputMode="numeric" value={f.beds} onChange={set('beds')} /></div>
            </div>
            <div className="field"><label htmlFor="he">Contact email</label><input id="he" type="email" required value={f.email} onChange={set('email')} /></div>
            <div className="field"><label htmlFor="hw">Website or booking page</label><input id="hw" type="url" placeholder="https://" value={f.website} onChange={set('website')} /></div>
            <div className="field"><label htmlFor="hn">Anything else?</label><textarea id="hn" rows={3} value={f.notes} onChange={set('notes')} placeholder="Season dates, facilities, prices" /></div>
            <button className="btn lg" style={{ width: '100%', marginTop: 20 }} disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Submit listing'}</button>
            {state === 'error' && <Err />}
          </form>}
      </div>
    </div></section>
  </>;
}

export function About() {
  useTitle('About');
  return <>
    <section className="hero" style={{ paddingBottom: 64 }}><Contours seed={9} opacity={0.5} />
      <div className="wrap center" style={{ position: 'relative' }}><span className="eyebrow">About</span><h1>Built for people who <span className="hl">walk for days</span></h1></div>
    </section>
    <section className="section" style={{ paddingTop: 0 }}><div className="prose">
      <p>Planning a multi-day hike used to mean a guidebook, a forum thread from years ago, a spreadsheet of distances and a dozen tabs of hut websites. The hardest question, where you will actually sleep each night, was answered last and by guesswork.</p>
      <p>Upward puts the whole trip on one map. Pick a trail, and we lay out a day-by-day plan with beds at the end of each stage. Drag the stages around, see the climb and walking time change, check the weather for your dates, and share it with the people you're walking with.</p>
      <h2>What we believe</h2>
      <ul>
        <li><b>Free for hikers.</b> Planning your walk shouldn't cost money.</li>
        <li><b>Fair to hosts.</b> Listings are free and we never take a commission.</li>
        <li><b>Open data.</b> Routes and places come from OpenStreetMap. When you find something wrong, fixing it on OpenStreetMap helps everyone.</li>
        <li><b>No account needed.</b> Sign up only when you want your plans on every device.</li>
      </ul>
      <h2>Data and credits</h2>
      <p>Routes, huts and villages © OpenStreetMap contributors (ODbL), via Waymarked Trails and the Overpass API. Elevation from the AWS Terrain Tiles open dataset. Topographic map tiles © OpenTopoMap (CC-BY-SA). Weather by Open-Meteo.</p>
      <p><Link to="/contact" className="link">Get in touch <Icon name="arrow" size={16} /></Link></p>
    </div></section>
  </>;
}

export function AppPage() {
  useTitle('Mobile app');
  return <>
    <section className="hero" style={{ paddingBottom: 72 }}><Contours seed={14} opacity={0.5} />
      <div className="wrap split" style={{ position: 'relative' }}>
        <div>
          <span className="eyebrow">Mobile app</span>
          <h1>Your plan, <span className="hl">on the trail</span></h1>
          <p className="lead" style={{ marginTop: 16 }}>The Upward app for iPhone and Android is in development. It will carry the itinerary you build here onto the trail, with offline maps, live elevation and progress, and no signal needed.</p>
          <div className="row" style={{ marginTop: 24 }}><span className="btn ghost" aria-disabled="true">App Store · coming soon</span><span className="btn ghost" aria-disabled="true">Google Play · coming soon</span></div>
          <p className="small mute" style={{ marginTop: 16 }}>Until then: open any plan, go to Share & export and download the GPX for your phone or watch.</p>
        </div>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))' }}>
          {[['wifi', 'Offline maps', 'Download the map corridor around your route before you leave.'], ['mountain', 'Live elevation', 'See the climb left to tonight\'s bed as you walk.'], ['list', 'Your days', 'Each day\'s distance, beds, notes and bookings.'], ['users', 'Synced', 'Changes from the web planner appear on your phone.']].map(([i, h, p]) =>
            <div key={h} className="card"><span className="ic" style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--soft)', color: 'var(--green)', display: 'grid', placeItems: 'center', marginBottom: 10 }}><Icon name={i} /></span><h4>{h}</h4><p className="small mute" style={{ margin: '4px 0 0' }}>{p}</p></div>)}
        </div>
      </div>
    </section>
  </>;
}

export function Contact() {
  useTitle('Contact');
  const [state, submit] = useNetlifyForm('contact');
  const [f, setF] = useState({ name: '', email: '', topic: 'Question', message: '' });
  const set = k => e => setF(s => ({ ...s, [k]: e.target.value }));
  return <section className="section" style={{ position: 'relative', overflow: 'hidden' }}><Contours seed={17} opacity={0.4} />
    <div className="wrap split" style={{ position: 'relative', alignItems: 'start' }}>
      <div><span className="eyebrow">Contact</span><h1 style={{ fontSize: 'clamp(36px,5vw,52px)' }}>Get in touch</h1><p className="lead" style={{ marginTop: 14 }}>Questions, feedback, bugs or a trail you'd like us to add. We read everything.</p><p className="mute">Or email hello@upward.example</p></div>
      <div className="formcard">
        {state === 'sent' ? <div className="center" style={{ padding: '40px 0' }}><h3>Thanks, {f.name.split(' ')[0] || 'friend'}.</h3><p className="mute">We'll reply to {f.email} as soon as we can.</p></div> :
          <form onSubmit={e => { e.preventDefault(); submit(f); }}>
            <div className="field"><label htmlFor="cn">Your name</label><input id="cn" required value={f.name} onChange={set('name')} /></div>
            <div className="field"><label htmlFor="ce">Email</label><input id="ce" type="email" required value={f.email} onChange={set('email')} /></div>
            <div className="field"><label htmlFor="ct">Topic</label><select id="ct" value={f.topic} onChange={set('topic')}>{['Question', 'Feedback', 'Bug report', 'Trail request', 'Accommodation'].map(o => <option key={o}>{o}</option>)}</select></div>
            <div className="field"><label htmlFor="cm">Message</label><textarea id="cm" rows={5} required value={f.message} onChange={set('message')} /></div>
            <button className="btn lg" style={{ width: '100%', marginTop: 20 }} disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send message'}</button>
            {state === 'error' && <Err />}
          </form>}
      </div>
    </div>
  </section>;
}

export function Privacy() {
  useTitle('Privacy');
  return <section className="section"><div className="prose">
    <h1 style={{ fontSize: 44, marginBottom: 20 }}>Privacy</h1>
    <p className="mute">Draft summary. Have your full policy reviewed for your company and jurisdiction before launch.</p>
    <h2>What we store</h2>
    <ul>
      <li><b>Without an account:</b> your plans and gear list are stored only in your browser's local storage. We don't receive them.</li>
      <li><b>With an account:</b> your email address, plans, gear list and the email addresses you invite to a plan, stored with our database provider (Supabase).</li>
      <li><b>Forms:</b> messages, trail requests and host listings you submit, stored with our hosting provider (Netlify).</li>
    </ul>
    <h2>Third parties your browser talks to</h2>
    <p>Map tiles (OpenTopoMap, OpenStreetMap, Esri), elevation tiles (Amazon Web Services) and weather (Open-Meteo) are loaded directly by your browser, so those services see your IP address and the map area or location requested.</p>
    <h2>Your choices</h2>
    <p>Delete plans at any time from My plans. To delete your account and all data, contact us.</p>
  </div></section>;
}

export function NotFound() {
  return <section className="section center"><div className="wrap"><h1>Off the map</h1><p className="lead" style={{ margin: '14px auto 24px' }}>We couldn't find that page.</p><Link to="/" className="btn">Back to the start</Link></div></section>;
}
