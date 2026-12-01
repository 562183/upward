import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Contours, Icon } from '../components/ui.jsx';
import { ARTICLES, bySlug } from '../data/journal.js';
import { byId } from '../data/trails.js';
import { useIndex } from '../lib/hooks.js';
import { ArticleCard } from './Home.jsx';
import { NotFound } from './Static.jsx';

export function Journal() {
  const [idx] = useIndex(); const [tag, setTag] = useState('');
  useEffect(() => { document.title = 'Journal · Upward'; }, []);
  const tags = [...new Set(ARTICLES.map(a => a.tag))];
  return <>
    <section className="hero" style={{ paddingBottom: 40 }}><Contours seed={27} opacity={0.5} />
      <div className="wrap center" style={{ position: 'relative' }}><span className="eyebrow">Journal</span><h1>Guides for <span className="hl">the trail ahead</span></h1><p className="lead" style={{ margin: '16px auto 0' }}>Planning advice, trail guides and gear notes.</p></div>
    </section>
    <section className="section" style={{ paddingTop: 24 }}><div className="wrap">
      <div className="row" style={{ justifyContent: 'center', marginBottom: 28 }}>
        <button className={'btn sm ' + (tag ? 'ghost' : '')} onClick={() => setTag('')}>All</button>
        {tags.map(t => <button key={t} className={'btn sm ' + (tag === t ? '' : 'ghost')} onClick={() => setTag(t)}>{t}</button>)}
      </div>
      <div className="grid">{ARTICLES.filter(a => !tag || a.tag === tag).map(a => <ArticleCard key={a.slug} a={a} idx={idx} />)}</div>
    </div></section>
  </>;
}

export function Article() {
  const { slug } = useParams(); const a = bySlug(slug); const [idx] = useIndex();
  useEffect(() => { if (a) document.title = `${a.title} · Upward`; }, [a]);
  if (!a) return <NotFound />;
  const t = a.trail && byId(a.trail);
  return <article>
    <section className="hero" style={{ paddingBottom: 40 }}><Contours seed={slug.length * 5} opacity={0.45} />
      <div className="prose" style={{ position: 'relative', padding: '0 24px' }}>
        <Link to="/journal" className="link small"><Icon name="back" size={16} /> Journal</Link>
        <div className="row" style={{ margin: '18px 0 12px' }}><span className="chip">{a.tag}</span><span className="small mute">{a.mins} min read</span></div>
        <h1 style={{ fontSize: 'clamp(34px,5vw,52px)' }}>{a.title}</h1>
        <p className="lead" style={{ marginTop: 14 }}>{a.summary}</p>
      </div>
    </section>
    <section style={{ padding: '0 24px 64px' }}><div className="prose">
      {a.body.map(([k, c], i) => k === 'h' ? <h2 key={i}>{c}</h2> : k === 'ul' ? <ul key={i}>{c.map((x, j) => <li key={j}>{x}</li>)}</ul> : <p key={i}>{c}</p>)}
      <div className="panel" style={{ marginTop: 40, padding: 28 }}>
        <h3>{t ? `Plan the ${t.name}` : 'Plan your next hike'}</h3>
        <p className="mute" style={{ margin: '8px 0 16px' }}>{t ? 'Open a day-by-day plan with beds at every stage.' : 'Pick a trail and get a day-by-day plan in a couple of minutes.'}</p>
        <Link to={t ? `/planner/${t.id}` : '/trails'} className="btn">{t ? 'Open in the planner' : 'Choose your trail'} <Icon name="arrow" size={16} /></Link>
      </div>
    </div></section>
    <section className="section bg-mist"><div className="wrap"><h2 style={{ fontSize: 30, marginBottom: 20 }}>Keep reading</h2><div className="grid">{ARTICLES.filter(x => x.slug !== slug).slice(0, 3).map(x => <ArticleCard key={x.slug} a={x} idx={idx} />)}</div></div></section>
  </article>;
}
