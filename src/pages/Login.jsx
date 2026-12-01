import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Contours, Icon, Logo } from '../components/ui.jsx';
import { hasBackend, googleEnabled, signInEmail, signInGoogle, useSession } from '../lib/store.js';

export default function Login() {
  const session = useSession();
  const [email, setEmail] = useState(''), [state, setState] = useState('idle'), [err, setErr] = useState('');
  useEffect(() => { document.title = 'Log in · Upward'; }, []);
  if (session) return <Navigate to="/plans" replace />;
  const go = async e => { e.preventDefault(); setState('sending'); setErr(''); try { await signInEmail(email); setState('sent'); } catch (er) { setErr(er.message); setState('idle'); } };
  return <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))', minHeight: 'calc(100dvh - 68px)' }}>
    <div style={{ position: 'relative', background: 'linear-gradient(160deg, #f3f8ee, #e4efd9)', padding: 'clamp(32px,6vw,72px)', overflow: 'hidden' }}>
      <Contours seed={31} opacity={0.6} />
      <div style={{ position: 'relative', maxWidth: 440 }}>
        <Logo />
        <h2 style={{ marginTop: 28 }}>Long hikes, planned <span className="hl">simply</span></h2>
        <div className="stack" style={{ marginTop: 28 }}>
          {[['map', 'Interactive route planning', 'Daily stages on a topo map with elevation and distance.'], ['bed', 'Find accommodation', 'Huts, hostels, guesthouses and campsites along your route.'], ['users', 'Plan together', 'Invite friends to edit your itinerary.'], ['phone', 'Every device', 'Your plans and gear list wherever you log in.']].map(([i, h, p]) =>
            <div key={h} className="feat"><span className="ic" style={{ background: '#fff' }}><Icon name={i} /></span><div><h4>{h}</h4><p>{p}</p></div></div>)}
        </div>
        <span className="chip" style={{ marginTop: 28, background: '#fff' }}>● 100% free to use</span>
      </div>
    </div>
    <div style={{ display: 'grid', placeItems: 'center', padding: 24 }}>
      <div style={{ width: 'min(400px, 100%)' }}>
        <h2 style={{ fontSize: 28, fontWeight: 600, marginBottom: 22 }}>Log in or create an account</h2>
        {!hasBackend ? <p className="mute">Accounts aren't switched on yet. You can still plan without one: plans are kept in this browser. <Link to="/planner" className="link">Start planning</Link></p>
          : state === 'sent' ? <div className="card"><h3>Check your email</h3><p className="mute" style={{ margin: '8px 0 0' }}>We sent a sign-in link to <b>{email}</b>. Open it on this device to log in.</p></div>
            : <>
              {googleEnabled && <><button className="btn ghost" style={{ width: '100%' }} onClick={() => signInGoogle().catch(er => setErr(er.message))}><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" /><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" /></svg> Continue with Google</button>
                <div className="row small mute" style={{ margin: '18px 0', gap: 12 }}><hr style={{ flex: 1, border: 0, borderTop: '1px solid var(--line)' }} />or<hr style={{ flex: 1, border: 0, borderTop: '1px solid var(--line)' }} /></div></>}
              <form onSubmit={go}>
                <label htmlFor="em">Email</label><input id="em" type="email" required autoComplete="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} />
                <button className="btn lg" style={{ width: '100%', marginTop: 14 }} disabled={state === 'sending'}>{state === 'sending' ? 'Sending link…' : 'Continue with email'}</button>
              </form>
              <p className="tiny mute" style={{ marginTop: 14 }}>We'll email you a sign-in link. No password needed. Plans you made in this browser move to your account.</p>
            </>}
        {err && <p className="small" style={{ color: '#b42318', marginTop: 10 }}>{err}</p>}
        <p className="small center" style={{ marginTop: 24 }}><Link to="/privacy" className="link">Privacy</Link></p>
      </div>
    </div>
  </section>;
}
