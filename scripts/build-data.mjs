// Build-time data fetcher: real routes (OpenStreetMap via Waymarked Trails),
// elevation (AWS Terrain Tiles, terrarium), and huts/villages (Overpass API).
// Writes public/data/index.json and public/data/trails/<id>.json.
// If a source fails, an existing file from a previous run is kept.
import fs from 'node:fs/promises';
import path from 'node:path';
import { PNG } from 'pngjs';
import { TRAILS } from '../src/data/trails.js';

const OUT = path.resolve('public/data');
const UA = { 'User-Agent': 'Upward hike planner build (contact via site)' };
const R = 6378137;
const toLL = ([x, y]) => [x / R * 180 / Math.PI, (2 * Math.atan(Math.exp(y / R)) - Math.PI / 2) * 180 / Math.PI];
const hav = (a, b) => { const t = Math.PI / 180, dl = (b[1] - a[1]) * t, dn = (b[0] - a[0]) * t, s = Math.sin(dl / 2) ** 2 + Math.cos(a[1] * t) * Math.cos(b[1] * t) * Math.sin(dn / 2) ** 2; return 2 * 6371000 * Math.asin(Math.sqrt(s)); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const r5 = v => Math.round(v * 1e5) / 1e5;

async function fetchT(url, opts = {}, ms = 90000) {
  const c = new AbortController(); const t = setTimeout(() => c.abort(), ms);
  try { return await fetch(url, { ...opts, headers: { ...UA, ...(opts.headers || {}) }, signal: c.signal }); } finally { clearTimeout(t); }
}

function collectWays(node, acc) {
  if (node.ways) for (const w of node.ways) if (w.geometry) acc.push(w);
  if (node.main) for (const m of node.main) collectWays(m, acc);
  return acc;
}
function chain(ws) {
  const pts = [];
  for (const w of ws) {
    let c = w.geometry.coordinates.map(toLL);
    if (w.direction === -1 || w.direction === 'backward') c = c.reverse();
    if (pts.length) { const L = pts[pts.length - 1]; if (hav(L, c[0]) > hav(L, c[c.length - 1]) + 5) c = c.reverse(); }
    pts.push(...(pts.length ? c.slice(1) : c));
  }
  return pts;
}
function segments(L, gap = 2000) {
  const segs = [[L[0]]];
  for (let i = 1; i < L.length; i++) { if (hav(L[i - 1], L[i]) > gap) segs.push([]); segs[segs.length - 1].push(L[i]); }
  return segs;
}
const segLen = s => { let d = 0; for (let i = 1; i < s.length; i++) d += hav(s[i - 1], s[i]); return d; };

function douglas(p, tol) {
  if (p.length < 3) return p;
  const keep = new Uint8Array(p.length); keep[0] = keep[p.length - 1] = 1; const st = [[0, p.length - 1]]; const k = 111320;
  while (st.length) {
    const [a, b] = st.pop(); let md = 0, mi = -1; const A = p[a], B = p[b], cl = Math.cos(A[1] * Math.PI / 180);
    const ax = A[0] * k * cl, ay = A[1] * k, dx = B[0] * k * cl - ax, dy = B[1] * k - ay, L2 = dx * dx + dy * dy;
    for (let i = a + 1; i < b; i++) {
      const px = p[i][0] * k * cl, py = p[i][1] * k; let t = L2 ? ((px - ax) * dx + (py - ay) * dy) / L2 : 0; t = Math.max(0, Math.min(1, t));
      const d = Math.hypot(px - ax - t * dx, py - ay - t * dy); if (d > md) { md = d; mi = i; }
    }
    if (md > tol) { keep[mi] = 1; st.push([a, mi], [mi, b]); }
  }
  return p.filter((_, i) => keep[i]);
}
function resample(p, n) {
  const cum = [0]; for (let i = 1; i < p.length; i++) cum.push(cum[i - 1] + hav(p[i - 1], p[i]));
  const tot = cum[cum.length - 1], out = []; let j = 0;
  for (let s = 0; s < n; s++) {
    const d = tot * s / (n - 1); while (j < p.length - 2 && cum[j + 1] < d) j++;
    const f = (d - cum[j]) / ((cum[j + 1] - cum[j]) || 1);
    out.push([p[j][0] + (p[j + 1][0] - p[j][0]) * f, p[j][1] + (p[j + 1][1] - p[j][1]) * f]);
  }
  return { out, tot };
}
function encode(pts) {
  let out = '', pl = 0, pn = 0;
  const e = v => { v = v < 0 ? ~(v << 1) : v << 1; let s = ''; while (v >= 0x20) { s += String.fromCharCode((0x20 | (v & 0x1f)) + 63); v >>= 5; } return s + String.fromCharCode(v + 63); };
  for (const [lng, lat] of pts) { const a = Math.round(lat * 1e5), b = Math.round(lng * 1e5); out += e(a - pl) + e(b - pn); pl = a; pn = b; }
  return out;
}

// --- elevation from terrarium tiles ---
const Z = 12, tiles = new Map();
async function tile(x, y) {
  const k = `${x}/${y}`;
  if (!tiles.has(k)) tiles.set(k, (async () => {
    for (let a = 0; a < 3; a++) {
      try {
        const r = await fetchT(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${Z}/${x}/${y}.png`, {}, 30000);
        if (!r.ok) throw new Error(r.status);
        return PNG.sync.read(Buffer.from(await r.arrayBuffer())).data;
      } catch (e) { await sleep(800); }
    }
    return null;
  })());
  return tiles.get(k);
}
async function elev([lon, lat]) {
  const n = 2 ** Z, xf = (lon + 180) / 360 * n, lr = lat * Math.PI / 180, yf = (1 - Math.log(Math.tan(lr) + 1 / Math.cos(lr)) / Math.PI) / 2 * n;
  const x = Math.floor(xf), y = Math.floor(yf); const d = await tile(x, y); if (!d) return null;
  const px = Math.min(255, Math.floor((xf - x) * 256)), py = Math.min(255, Math.floor((yf - y) * 256)), i = (py * 256 + px) * 4;
  return d[i] * 256 + d[i + 1] + d[i + 2] / 256 - 32768;
}

// --- Overpass ---
const OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
const T0 = Date.now(), BUDGET = 11 * 60 * 1000; // stop asking Overpass after 9 minutes in total
async function overpass(q) {
  for (const u of OVERPASS) {
    if (Date.now() - T0 > BUDGET) { console.warn('  overpass budget used up'); return null; }
    try {
      const r = await fetchT(u, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'data=' + encodeURIComponent(q) }, 100000);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return (await r.json()).elements;
    } catch (e) { console.warn('  overpass', u, e.message); await sleep(2000); }
  }
  return null;
}

function orient(full, t) {
  let pts = full;
  const loop = hav(pts[0], pts[pts.length - 1]) < 1500;
  if (loop) {
    // rotate so the route starts nearest the conventional start
    let bi = 0, bd = 1e12; pts.forEach((p, i) => { const d = hav(p, t.start); if (d < bd) { bd = d; bi = i; } });
    pts = [...pts.slice(bi), ...pts.slice(1, bi + 1)];
    const q = Math.floor(pts.length * 0.15), via = t.via;
    if (via) {
      const near = s => Math.min(...s.map(p => hav(p, via)));
      if (near(pts.slice(-q)) < near(pts.slice(0, q))) pts = pts.slice().reverse();
    }
  } else if (hav(pts[pts.length - 1], t.start) < hav(pts[0], t.start)) pts = pts.slice().reverse();
  return { pts, loop };
}

async function build(t) {
  console.log('▸', t.id, t.name);
  const r = await fetchT(`https://hiking.waymarkedtrails.org/api/v1/details/relation/${t.rel}`);
  if (!r.ok) throw new Error('waymarked ' + r.status);
  const d = await r.json();
  let full = chain(collectWays(d.route, []));
  // keep the main continuous line; join segments only where told to
  let segs = segments(full);
  if (t.joinSegments) {
    full = [];
    for (const s of segs) { if (!full.length) full = s; else { const L = full[full.length - 1]; full = hav(L, s[0]) <= hav(L, s[s.length - 1]) ? [...full, ...s] : [...full, ...s.slice().reverse()]; } }
    // make sure the first segment's direction keeps continuity
    const alt = [...segs[0].slice().reverse(), ...segs.slice(1).flat()];
    if (segLen(alt) < segLen(full)) full = alt;
  } else {
    full = segs.reduce((a, b) => segLen(b) > segLen(a) ? b : a);
  }
  const { pts: oriented, loop } = orient(full, t);
  const line = douglas(oriented, 10);
  const n = Math.min(1400, Math.max(200, Math.round(segLen(oriented) / 120)));
  const { out, tot } = resample(oriented, n);
  const raw = await Promise.all(out.map(elev));
  // fill gaps, then light smoothing to reduce DEM noise
  for (let i = 0; i < raw.length; i++) if (raw[i] == null) raw[i] = raw[i - 1] ?? raw.find(v => v != null) ?? 0;
  const ele = raw.map((_, i) => { const a = raw[Math.max(0, i - 1)], b = raw[i], c = raw[Math.min(raw.length - 1, i + 1)]; return Math.round((a + 2 * b + c) / 4); });
  const step = tot / (n - 1);
  let up = 0, down = 0; for (let i = 1; i < ele.length; i++) { const dh = ele[i] - ele[i - 1]; dh > 0 ? up += dh : down -= dh; }

  // huts, hostels, campsites and villages within ~1.5 km of the route
  let s = 90, w = 180, nn = -90, e = -180; for (const [x, y] of line) { s = Math.min(s, y); nn = Math.max(nn, y); w = Math.min(w, x); e = Math.max(e, x); }
  const bb = [s - 0.02, w - 0.02, nn + 0.02, e + 0.02].map(v => v.toFixed(4)).join(',');
  const q = `[out:json][timeout:95];(nwr["tourism"~"^(alpine_hut|wilderness_hut|hostel|guest_house|hotel|motel|camp_site|chalet)$"]["name"](${bb});node["place"~"^(town|village|hamlet)$"]["name"](${bb}););out center tags;`;
  const els = await overpass(q);
  const nearest = p => { let bd = 1e12, bi = 0; for (let i = 0; i < out.length; i += 1) { const dd = hav(p, out[i]); if (dd < bd) { bd = dd; bi = i; } } return [bi, bd]; };
  let huts = null, places = null;
  if (els) {
    huts = []; places = [];
    for (const el of els) {
      const p = el.center ? [el.center.lon, el.center.lat] : [el.lon, el.lat]; if (p[0] == null) continue;
      const tg = el.tags || {};
      const [i, off] = nearest(p);
      if (tg.place) { if (off < 1500) places.push({ n: tg.name, t: tg.place, ll: [r5(p[0]), r5(p[1])], i }); continue; }
      const lim = /hut|camp/.test(tg.tourism) ? 1500 : 900;
      if (off > lim) continue;
      huts.push({
        n: tg.name, t: tg.tourism, ll: [r5(p[0]), r5(p[1])], i, off: Math.round(off),
        ele: tg.ele ? Math.round(parseFloat(tg.ele)) || null : null,
        web: tg.website || tg['contact:website'] || null, ph: tg.phone || tg['contact:phone'] || null,
        beds: tg.beds || tg.capacity || null, op: tg.operator || null, season: tg.opening_hours || null
      });
    }
    huts.sort((a, b) => a.i - b.i); places.sort((a, b) => a.i - b.i);
  }
  return {
    id: t.id, rel: t.rel, name: t.name, loop, km: Math.round(tot / 100) / 10, up, down,
    min: Math.min(...ele), max: Math.max(...ele), step: Math.round(step * 10) / 10,
    bbox: [r5(w), r5(s), r5(e), r5(nn)],
    line: encode(line), pts: encode(out), ele, huts, places,
    thumb: encode(resample(oriented, 90).out),
    source: 'OpenStreetMap contributors (ODbL) via Waymarked Trails; elevation: AWS Terrain Tiles; huts via Overpass API',
    built: new Date().toISOString()
  };
}

await fs.mkdir(path.join(OUT, 'trails'), { recursive: true });
const LIVE = process.env.URL || 'https://upward-hikes.netlify.app';
const REFRESH = process.env.REFRESH_DATA === '1';
const index = [];
for (const t of TRAILS) {
  const file = path.join(OUT, 'trails', t.id + '.json');
  let old = null;
  try { old = JSON.parse(await fs.readFile(file, 'utf8')); } catch {}
  if (!old) { try { const r = await fetchT(`${LIVE}/data/trails/${t.id}.json`, {}, 20000); if (r.ok) old = await r.json(); } catch {} }
  if (old && old.rel !== t.rel) old = null;
  if (old && !REFRESH && old.huts?.length) {
    await fs.writeFile(file, JSON.stringify(old)); index.push(summary(old)); console.log('▸', t.id, 'reused published data'); continue;
  }
  try {
    const data = await build(t);
    if (!data.huts && old?.huts) { data.huts = old.huts; data.places = old.places; }
    data.huts ||= []; data.places ||= [];
    await fs.writeFile(file, JSON.stringify(data));
    console.log(`  ✓ ${data.km} km, +${data.up} m, ${data.huts.length} beds, ${data.places.length} places`);
    index.push(summary(data));
  } catch (e) {
    console.warn('  ✗', t.id, e.message);
    if (old) { await fs.writeFile(file, JSON.stringify(old)); index.push(summary(old)); }
  }
  await sleep(1500);
}
function summary(d) { return { id: d.id, km: d.km, up: d.up, down: d.down, min: d.min, max: d.max, loop: d.loop, bbox: d.bbox, thumb: d.thumb, beds: d.huts.length }; }
await fs.writeFile(path.join(OUT, 'index.json'), JSON.stringify(index));
console.log('Wrote', index.length, 'trails');
if (!index.length) process.exit(1);
