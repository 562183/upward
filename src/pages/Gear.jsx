import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon, useToast } from '../components/ui.jsx';
import { loadGear, saveGear, useSession } from '../lib/store.js';

const CATS = ['Pack', 'Sleep', 'Shelter', 'Clothing', 'Kitchen', 'Water', 'Electronics', 'Navigation', 'First aid & hygiene', 'Food', 'Other'];
const TYPES = { base: 'Base', worn: 'Worn', cons: 'Consumable' };
const uid = () => Math.random().toString(36).slice(2, 10);
const mk = (cat, rows) => rows.map(([name, g, type = 'base', qty = 1]) => ({ id: uid(), cat, name, g, type, qty, packed: false }));
const TEMPLATES = {
  hut: { label: 'Hut to hut', typical: 7, items: [
    ...mk('Pack', [['Backpack 35 L', 1100], ['Pack liner', 80], ['Trekking poles', 480, 'worn']]),
    ...mk('Sleep', [['Sleeping bag liner', 220], ['Earplugs and eye mask', 15]]),
    ...mk('Clothing', [['Waterproof jacket', 330], ['Waterproof trousers', 230], ['Insulated jacket', 320], ['Fleece or midlayer', 280], ['Spare base layer', 170], ['Hut clothes', 350], ['Socks', 70, 'base', 2], ['Hat and gloves', 120], ['Hiking boots', 1200, 'worn'], ['Shirt and shorts', 330, 'worn']]),
    ...mk('Water', [['Bottles 2 × 1 L', 120], ['Water for the day', 1500, 'cons']]),
    ...mk('Electronics', [['Phone', 200, 'worn'], ['Power bank 10,000 mAh', 210], ['Charger and cable', 70], ['Headtorch', 80]]),
    ...mk('First aid & hygiene', [['First aid kit', 180], ['Toiletries', 200], ['Sun cream', 100], ['Quick-dry towel', 110]]),
    ...mk('Food', [['Lunch and snacks', 700, 'cons']]),
  ] },
  camp: { label: 'Camping', typical: 9.5, items: [
    ...mk('Pack', [['Backpack 55 L', 1400], ['Pack liner', 90], ['Trekking poles', 480, 'worn']]),
    ...mk('Shelter', [['Tent', 1400], ['Footprint', 200]]),
    ...mk('Sleep', [['Sleeping bag', 900], ['Sleeping mat', 450], ['Pillow', 70]]),
    ...mk('Clothing', [['Waterproof jacket', 330], ['Waterproof trousers', 230], ['Insulated jacket', 320], ['Spare base layer', 170], ['Socks', 70, 'base', 3], ['Hiking boots', 1200, 'worn'], ['Shirt and shorts', 330, 'worn']]),
    ...mk('Kitchen', [['Stove and pot', 380], ['Gas canister', 360, 'cons'], ['Spork and mug', 80]]),
    ...mk('Water', [['Bottles 2 × 1 L', 120], ['Filter', 90], ['Water for the day', 1500, 'cons']]),
    ...mk('Electronics', [['Phone', 200, 'worn'], ['Power bank 20,000 mAh', 350], ['Headtorch', 80]]),
    ...mk('First aid & hygiene', [['First aid kit', 180], ['Toiletries', 200], ['Trowel', 60]]),
    ...mk('Food', [['Food for 3 days', 2400, 'cons']]),
  ] },
};
const kg = g => (g / 1000).toFixed(2) + ' kg';

export default function Gear() {
  const session = useSession(); const toast = useToast();
  const [g, setG] = useState(null), [undo, setUndo] = useState(null), [mode, setMode] = useState('edit');
  const first = useRef(true);
  useEffect(() => { document.title = 'Gear list · Upward'; loadGear().then(d => setG(d?.items ? d : { template: 'hut', items: TEMPLATES.hut.items })); }, [session]);
  useEffect(() => { if (!g) return; if (first.current) { first.current = false; return; } const h = setTimeout(() => saveGear(g).catch(() => {}), 700); return () => clearTimeout(h); }, [g]);
  const up = (id, patch) => setG(s => ({ ...s, items: s.items.map(i => i.id === id ? { ...i, ...patch } : i) }));
  const del = id => setG(s => { const i = s.items.findIndex(x => x.id === id); setUndo({ item: s.items[i], at: i }); return { ...s, items: s.items.filter(x => x.id !== id) }; });
  const add = cat => setG(s => ({ ...s, items: [...s.items, { id: uid(), cat, name: '', g: 100, type: 'base', qty: 1, packed: false }] }));
  const sum = useMemo(() => {
    if (!g) return null;
    const w = i => (+i.g || 0) * (+i.qty || 1), by = t => g.items.filter(i => i.type === t).reduce((a, i) => a + w(i), 0);
    const cats = CATS.map(c => [c, g.items.filter(i => i.cat === c && i.type !== 'worn').reduce((a, i) => a + w(i), 0)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
    return { base: by('base'), worn: by('worn'), cons: by('cons'), cats, packed: g.items.filter(i => i.packed).length, heaviest: [...g.items].filter(i => i.type === 'base').sort((a, b) => w(b) - w(a)).slice(0, 5) };
  }, [g]);
  if (!g) return <div className="wrap section"><div className="skeleton" style={{ height: 400 }} /></div>;
  const typical = TEMPLATES[g.template || 'hut'].typical, pos = x => Math.min(97, Math.max(3, (x - 3) / 10 * 100));
  const verdict = sum.base / 1000 < typical - 1 ? 'Lighter than typical' : sum.base / 1000 > typical + 1 ? 'Heavier than typical' : 'About typical';
  const text = () => CATS.map(c => { const it = g.items.filter(i => i.cat === c); return it.length ? `${c}\n` + it.map(i => `- ${i.qty > 1 ? i.qty + ' × ' : ''}${i.name} (${i.g} g, ${TYPES[i.type]})`).join('\n') : ''; }).filter(Boolean).join('\n\n') + `\n\nBase ${kg(sum.base)} · Worn ${kg(sum.worn)} · Consumable ${kg(sum.cons)}`;
  return <section className="section" style={{ paddingTop: 48 }}><div className="wrap">
    <span className="eyebrow">Gear</span>
    <div className="row between" style={{ alignItems: 'end' }}><div><h1 style={{ fontSize: 'clamp(36px,5vw,52px)' }}>Weigh <span className="hl">every gram</span></h1><p className="mute" style={{ marginTop: 8 }}>Edit any line and the totals update. {session ? 'Saved to your account.' : 'Saved in this browser.'}</p></div>
      <div className="tabs" style={{ width: 260 }}><button className={mode === 'edit' ? 'on' : ''} onClick={() => setMode('edit')}>Edit list</button><button className={mode === 'pack' ? 'on' : ''} onClick={() => setMode('pack')}>Packing ({sum.packed}/{g.items.length})</button></div></div>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 380px), 1fr))', gap: 32, marginTop: 28, alignItems: 'start' }}>
      <div style={{ gridColumn: 'span 1' }}>
        {CATS.map(c => { const items = g.items.filter(i => i.cat === c); if (!items.length && mode === 'pack') return null; return <div key={c} className="gear-cat">
          <div className="row between"><h3 style={{ fontSize: 17 }}>{c}</h3><span className="small mute num">{kg(items.reduce((a, i) => a + i.g * (i.qty || 1), 0))}</span></div>
          {items.map(i => <div key={i.id} className="gear-row">
            <input type="checkbox" checked={i.packed} onChange={e => up(i.id, { packed: e.target.checked })} aria-label={`Packed ${i.name}`} />
            {mode === 'edit' ? <input value={i.name} onChange={e => up(i.id, { name: e.target.value })} placeholder="Item" aria-label="Item name" /> : <span style={{ textDecoration: i.packed ? 'line-through' : 'none', color: i.packed ? 'var(--mute)' : 'inherit' }}>{i.qty > 1 ? `${i.qty} × ` : ''}{i.name}</span>}
            {mode === 'edit' ? <select className="gtype" value={i.type} onChange={e => up(i.id, { type: e.target.value })} aria-label="Type">{Object.entries(TYPES).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select> : <span className="gtype small mute">{TYPES[i.type]}</span>}
            {mode === 'edit' ? <input type="number" min="0" inputMode="numeric" value={i.g} onChange={e => up(i.id, { g: Math.max(0, +e.target.value) })} aria-label="Grams" style={{ textAlign: 'right' }} /> : <span className="small num" style={{ textAlign: 'right' }}>{i.g * (i.qty || 1)} g</span>}
            {mode === 'edit' ? <button className="iconbtn" style={{ width: 34, height: 34 }} aria-label={`Remove ${i.name}`} onClick={() => del(i.id)}><Icon name="x" size={16} /></button> : <span />}
          </div>)}
          {mode === 'edit' && <button className="link small" style={{ border: 0, background: 'none', cursor: 'pointer', marginTop: 6 }} onClick={() => add(c)}><Icon name="plus" size={14} /> Add to {c.toLowerCase()}</button>}
        </div>; })}
        <div className="row" style={{ marginTop: 28, gap: 8 }}>
          {undo && <button className="btn ghost sm" onClick={() => { setG(s => { const it = [...s.items]; it.splice(undo.at, 0, undo.item); return { ...s, items: it }; }); setUndo(null); }}>Undo remove</button>}
          <button className="btn ghost sm" onClick={async () => { try { await navigator.clipboard.writeText(text()); toast('List copied'); } catch { toast('Copy not available'); } }}><Icon name="copy" size={16} /> Copy as text</button>
          <button className="btn ghost sm" onClick={() => setG(s => ({ ...s, items: s.items.map(i => ({ ...i, packed: false })) }))}>Unpack all</button>
          <select aria-label="Start from a template" value="" onChange={e => { if (e.target.value && confirm('Replace your list with this template?')) setG({ template: e.target.value, items: TEMPLATES[e.target.value].items.map(i => ({ ...i, id: uid() })) }); }} style={{ width: 'auto', minHeight: 36, padding: '4px 10px', fontSize: 14 }}><option value="">Start from a template…</option>{Object.entries(TEMPLATES).map(([k, t]) => <option key={k} value={k}>{t.label}</option>)}</select>
        </div>
      </div>
      <div className="card" style={{ position: 'sticky', top: 90, padding: 26 }}>
        <div className="row" style={{ gap: 26, alignItems: 'end' }}>
          <div><div className="tiny mute" style={{ textTransform: 'uppercase', letterSpacing: '.06em' }}>Base weight</div><div style={{ fontSize: 42, fontWeight: 700, color: 'var(--green)', letterSpacing: '-.02em', lineHeight: 1.1 }}>{(sum.base / 1000).toFixed(1)} kg</div></div>
          <div className="stat"><b>{(sum.worn / 1000).toFixed(1)} kg</b><span>worn</span></div>
          <div className="stat"><b>{(sum.cons / 1000).toFixed(1)} kg</b><span>consumable</span></div>
        </div>
        <div className="row between small" style={{ marginTop: 18 }}><span className="mute">vs a typical {TEMPLATES[g.template || 'hut'].label.toLowerCase()} pack ({typical} kg)</span><span className="chip">{verdict}</span></div>
        <div className="meter"><em style={{ left: pos(typical) + '%' }} /><i style={{ left: pos(sum.base / 1000) + '%' }} /></div>
        <div className="row between tiny mute"><span>Ultralight</span><span>Typical</span><span>Heavy</span></div>
        <div className="row between" style={{ marginTop: 22, paddingTop: 16, borderTop: '1px solid var(--line)' }}><b>On your back at the start</b><b className="num">{kg(sum.base + sum.cons)}</b></div>
        <h4 style={{ marginTop: 20 }}>By category</h4>
        {sum.cats.map(([c, w]) => <div key={c} style={{ display: 'grid', gridTemplateColumns: '130px 1fr 70px', gap: 10, alignItems: 'center', fontSize: 14, margin: '8px 0' }}><span>{c}</span><span className="hbar"><i style={{ width: (w / sum.cats[0][1] * 100) + '%', background: 'var(--green-3)' }} /></span><span className="num" style={{ textAlign: 'right' }}>{kg(w)}</span></div>)}
        <h4 style={{ marginTop: 20 }}>Heaviest items</h4>
        <ol className="small" style={{ paddingLeft: 18, margin: '6px 0 0' }}>{sum.heaviest.map(i => <li key={i.id}>{i.name || 'Unnamed'} <span className="mute">· {i.g * (i.qty || 1)} g</span></li>)}</ol>
      </div>
    </div>
  </div></section>;
}
