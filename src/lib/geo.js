// Geometry, stage maths and trail data loading.
export const DAY_COLORS = ['#e0457b', '#f0a202', '#22a39f', '#7b61ff', '#f26b3a', '#2f9e44', '#d6336c', '#1c7ed6', '#a06cd5', '#e8590c', '#0ca678', '#5c7cfa', '#c2255c', '#f59f00', '#15aabf', '#845ef7'];
export const dayColor = i => DAY_COLORS[i % DAY_COLORS.length];

export function decode(str) {
  const pts = []; let i = 0, lat = 0, lng = 0;
  while (i < str.length) {
    for (const k of [0, 1]) {
      let b, shift = 0, res = 0;
      do { b = str.charCodeAt(i++) - 63; res |= (b & 0x1f) << shift; shift += 5; } while (b >= 0x20);
      const d = res & 1 ? ~(res >> 1) : res >> 1;
      if (k === 0) lat += d; else lng += d;
    }
    pts.push([lng / 1e5, lat / 1e5]);
  }
  return pts;
}
export const hav = (a, b) => { const t = Math.PI / 180, dl = (b[1] - a[1]) * t, dn = (b[0] - a[0]) * t, s = Math.sin(dl / 2) ** 2 + Math.cos(a[1] * t) * Math.cos(b[1] * t) * Math.sin(dn / 2) ** 2; return 2 * 6371000 * Math.asin(Math.sqrt(s)); };

const cache = new Map();
export function loadIndex() {
  if (!cache.has('index')) cache.set('index', fetch('/data/index.json').then(r => { if (!r.ok) throw new Error('No trail index'); return r.json(); }).then(list => Object.fromEntries(list.map(t => [t.id, { ...t, thumbPts: decode(t.thumb) }]))));
  return cache.get('index');
}
export function loadTrail(id) {
  if (!cache.has(id)) cache.set(id, fetch(`/data/trails/${id}.json`).then(r => { if (!r.ok) throw new Error('Trail not found'); return r.json(); }).then(d => ({
    ...d, linePts: decode(d.line), pts: decode(d.pts),
  })));
  return cache.get(id);
}

// A trail as walked in a given direction. Index i of ele/pts is at km i*step/1000.
export function view(d, reverse = false) {
  const N = d.ele.length - 1, kmAt = i => i * d.step / 1000;
  if (!reverse) return { ...d, N, kmAt, reverse: false };
  const flip = x => ({ ...x, i: N - x.i });
  return {
    ...d, N, kmAt, reverse: true,
    ele: d.ele.slice().reverse(), pts: d.pts.slice().reverse(), linePts: d.linePts.slice().reverse(),
    huts: d.huts.map(flip).sort((a, b) => a.i - b.i), places: d.places.map(flip).sort((a, b) => a.i - b.i),
  };
}
export const idxAt = (v, km) => Math.max(0, Math.min(v.N, Math.round(km * 1000 / v.step)));

// DIN 33466 walking time: 4 km/h on the flat, 300 m/h up, 500 m/h down
export function walkHours(km, up, down) { const h = km / 4, v = up / 300 + down / 500; return Math.max(h, v) + Math.min(h, v) / 2; }
export const fmtH = h => `${Math.floor(h)}h${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
export const fmtN = n => Math.round(n).toLocaleString('en-GB');

export function stages(v, cuts) {
  const out = []; let prev = 0;
  for (const c of cuts) {
    const i0 = idxAt(v, prev), i1 = idxAt(v, c); let up = 0, down = 0, hi = -1e9, lo = 1e9;
    for (let i = i0 + 1; i <= i1; i++) { const dh = v.ele[i] - v.ele[i - 1]; dh > 0 ? up += dh : down -= dh; }
    for (let i = i0; i <= i1; i++) { hi = Math.max(hi, v.ele[i]); lo = Math.min(lo, v.ele[i]); }
    const km = c - prev;
    out.push({ from: prev, to: c, i0, i1, km, up, down, hi, lo, hours: walkHours(km, up, down), end: v.pts[i1], start: v.pts[i0] });
    prev = c;
  }
  return out;
}

// Name for a point along the route: the nearest village or hut
export function nameAt(v, i, maxIdx = 12) {
  let best = null, bd = 1e9;
  for (const p of [...v.places, ...v.huts]) { const d = Math.abs(p.i - i); if (d < bd) { bd = d; best = p; } }
  return best && bd <= maxIdx ? best.n : null;
}

// Suggested split: even distance per day, snapped to a nearby bed or village
export function suggestCuts(v, days) {
  const total = v.km, cuts = [], beds = {};
  const stops = [...v.huts.map(h => ({ ...h, kind: 'bed' })), ...v.places.map(p => ({ ...p, kind: 'place' }))];
  for (let k = 1; k < days; k++) {
    const target = total * k / days, win = total / days * 0.22;
    const lo = Math.max((cuts[k - 2] || 0) + 2, target - win), hi = target + win;
    let best = null, bs = 1e9;
    for (const s of stops) {
      const km = v.kmAt(s.i); if (km < lo || km > hi) continue;
      const score = Math.abs(km - target) + (s.kind === 'bed' ? 0 : 1.5) + s.off / 1000 * 0 ;
      if (score < bs) { bs = score; best = s; }
    }
    const km = best ? v.kmAt(best.i) : target;
    cuts.push(round1(km));
    if (best && best.kind === 'bed') beds[k - 1] = best.n;
  }
  cuts.push(round1(total));
  return { cuts, beds };
}
export const round1 = x => Math.round(x * 10) / 10;

// beds near the end of a stage (within ~2 km along the route)
export function bedsNear(v, i, km = 2) {
  const w = km * 1000 / v.step;
  return v.huts.filter(h => Math.abs(h.i - i) <= w).sort((a, b) => Math.abs(a.i - i) - Math.abs(b.i - i));
}

export function nearestIdx(v, lngLat) {
  let bi = 0, bd = 1e12;
  for (let i = 0; i < v.pts.length; i++) { const p = v.pts[i], dx = (p[0] - lngLat[0]) * Math.cos(p[1] * Math.PI / 180), dy = p[1] - lngLat[1], d = dx * dx + dy * dy; if (d < bd) { bd = d; bi = i; } }
  return bi;
}

export const HUT_TYPES = {
  alpine_hut: 'Mountain hut', wilderness_hut: 'Shelter', hostel: 'Hostel', guest_house: 'Guesthouse',
  hotel: 'Hotel', motel: 'Motel', camp_site: 'Campsite', chalet: 'Chalet',
};

export function toGPX(v, st, title) {
  const esc = s => String(s).replace(/[<&>"]/g, c => ({ '<': '&lt;', '&': '&amp;', '>': '&gt;', '"': '&quot;' }[c]));
  const trk = st.map((s, d) => `<trk><name>${esc(`${title} - Day ${d + 1}`)}</name><trkseg>${v.pts.slice(s.i0, s.i1 + 1).map((p, j) => `<trkpt lat="${p[1]}" lon="${p[0]}"><ele>${v.ele[s.i0 + j]}</ele></trkpt>`).join('')}</trkseg></trk>`).join('');
  const wpt = st.map((s, d) => `<wpt lat="${s.end[1]}" lon="${s.end[0]}"><name>${esc(`End of day ${d + 1}`)}</name></wpt>`).join('');
  return `<?xml version="1.0" encoding="UTF-8"?><gpx version="1.1" creator="Upward" xmlns="http://www.topografix.com/GPX/1/1"><metadata><name>${esc(title)}</name></metadata>${wpt}${trk}</gpx>`;
}
