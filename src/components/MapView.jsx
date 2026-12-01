import { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { dayColor, nearestIdx, HUT_TYPES, fmtN } from '../lib/geo.js';
import { Icon } from './ui.jsx';

const BASES = {
  topo: { label: 'Topo', tiles: ['a', 'b', 'c'].map(s => `https://${s}.tile.opentopomap.org/{z}/{x}/{y}.png`), max: 17, attr: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, SRTM | © <a href="https://opentopomap.org">OpenTopoMap</a> (CC-BY-SA)' },
  streets: { label: 'Streets', tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], max: 19, attr: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' },
  satellite: { label: 'Satellite', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'], max: 18, attr: 'Imagery © Esri, Maxar, Earthstar Geographics' },
};
const HUT_COLOR = ['match', ['get', 't'], 'alpine_hut', '#215d00', 'wilderness_hut', '#6c9a4a', 'camp_site', '#dd9b12', 'hostel', '#5a56cc', 'guest_house', '#e0457b', 'chalet', '#22a39f', '#4a46bd'];

function style() {
  const sources = {}, layers = [];
  for (const [k, b] of Object.entries(BASES)) {
    sources[k] = { type: 'raster', tiles: b.tiles, tileSize: 256, maxzoom: b.max, attribution: b.attr };
    layers.push({ id: k, type: 'raster', source: k, layout: { visibility: k === 'topo' ? 'visible' : 'none' } });
  }
  sources.dem = { type: 'raster-dem', tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'], encoding: 'terrarium', tileSize: 256, maxzoom: 14, attribution: 'Elevation: AWS Terrain Tiles' };
  return { version: 8, sources, layers };
}

const lineFC = (v, st) => ({
  type: 'FeatureCollection',
  features: (st?.length ? st : [{ i0: 0, i1: v.N }]).map((s, d) => ({ type: 'Feature', properties: { d, c: st?.length ? dayColor(d) : '#215d00' }, geometry: { type: 'LineString', coordinates: v.pts.slice(s.i0, s.i1 + 1) } })),
});
const hutFC = huts => ({ type: 'FeatureCollection', features: huts.map((h, k) => ({ type: 'Feature', properties: { k, t: h.t, n: h.n }, geometry: { type: 'Point', coordinates: h.ll } })) });

export default function MapView({ v, st, selected = -1, hoverIdx = null, onHover, onMoveCut, onSelectDay, onHut, showHuts = true, height = '100%', interactive = true, fitKey }) {
  const el = useRef(null), map = useRef(null), markers = useRef([]), hoverM = useRef(null), ready = useRef(false);
  const cb = useRef({}); cb.current = { onHover, onMoveCut, onSelectDay, onHut, v, st };
  const [base, setBase] = useState('topo'), [terrain, setTerrain] = useState(false), [menu, setMenu] = useState(false);

  useEffect(() => {
    const m = new maplibregl.Map({ container: el.current, style: style(), bounds: v ? [[v.bbox[0], v.bbox[1]], [v.bbox[2], v.bbox[3]]] : undefined, fitBoundsOptions: { padding: 40 }, attributionControl: { compact: true }, interactive, maxPitch: 75 });
    map.current = m;
    if (interactive) m.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');
    if (interactive) m.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-left');
    m.on('load', () => {
      m.addSource('route', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      m.addSource('huts', { type: 'geojson', data: { type: 'FeatureCollection', features: [] } });
      m.addLayer({ id: 'route-casing', type: 'line', source: 'route', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': '#fff', 'line-width': ['interpolate', ['linear'], ['zoom'], 6, 5, 14, 10] } });
      m.addLayer({ id: 'route-line', type: 'line', source: 'route', layout: { 'line-join': 'round', 'line-cap': 'round' }, paint: { 'line-color': ['get', 'c'], 'line-width': ['interpolate', ['linear'], ['zoom'], 6, 3, 14, 6], 'line-opacity': 1 } });
      m.addLayer({ id: 'huts', type: 'circle', source: 'huts', minzoom: 9, paint: { 'circle-radius': ['interpolate', ['linear'], ['zoom'], 9, 4, 14, 8], 'circle-color': HUT_COLOR, 'circle-stroke-color': '#fff', 'circle-stroke-width': 2 } });
      ready.current = true; sync(); syncHuts();
      if (interactive) {
        m.on('mousemove', 'route-line', e => { m.getCanvas().style.cursor = 'pointer'; const { v } = cb.current; cb.current.onHover?.(nearestIdx(v, [e.lngLat.lng, e.lngLat.lat])); });
        m.on('mouseleave', 'route-line', () => { m.getCanvas().style.cursor = ''; cb.current.onHover?.(null); });
        m.on('click', 'route-line', e => cb.current.onSelectDay?.(e.features[0].properties.d));
        m.on('mouseenter', 'huts', () => m.getCanvas().style.cursor = 'pointer');
        m.on('mouseleave', 'huts', () => m.getCanvas().style.cursor = '');
        m.on('click', 'huts', e => { const h = cb.current.v.huts[e.features[0].properties.k]; hutPopup(m, h); cb.current.onHut?.(h); });
      }
    });
    m.on('error', () => {});
    return () => { m.remove(); map.current = null; ready.current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function hutPopup(m, h) {
    const div = document.createElement('div');
    const t = (tag, txt, st) => { const e = document.createElement(tag); e.textContent = txt; if (st) e.style.cssText = st; div.appendChild(e); return e; };
    t('b', h.n, 'display:block;font-size:15px;margin-bottom:2px');
    t('div', [HUT_TYPES[h.t] || h.t, h.ele ? fmtN(h.ele) + ' m' : null, h.off > 80 ? `${(h.off / 1000).toFixed(1)} km off route` : 'On route'].filter(Boolean).join(' · '), 'color:#6b7568;font-size:13px');
    if (h.beds) t('div', `${h.beds} beds`, 'font-size:13px');
    if (h.web) { const a = t('a', 'Website ↗', 'color:#215d00;font-weight:600;font-size:13px'); a.href = h.web.startsWith('http') ? h.web : 'https://' + h.web; a.target = '_blank'; a.rel = 'noopener'; }
    if (h.ph) t('div', h.ph, 'font-size:13px');
    new maplibregl.Popup({ offset: 10, maxWidth: '260px' }).setLngLat(h.ll).setDOMContent(div).addTo(m);
  }

  function sync() {
    const m = map.current, { v, st } = cb.current; if (!m || !ready.current || !v) return;
    m.getSource('route').setData(lineFC(v, st));
    markers.current.forEach(mk => mk.remove()); markers.current = [];
    const ends = st?.length ? st : [];
    const mk = (ll, label, cls, draggable, k) => {
      const e = document.createElement('div');
      e.style.cssText = `width:26px;height:26px;border-radius:50%;display:grid;place-items:center;font:700 12px DM Sans,sans-serif;color:#fff;border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.3);background:${cls};cursor:${draggable ? 'grab' : 'pointer'}`;
      e.textContent = label; e.title = draggable ? 'Drag along the route to change where this day ends' : '';
      const marker = new maplibregl.Marker({ element: e, draggable }).setLngLat(ll).addTo(m);
      if (draggable) {
        marker.on('drag', () => { const ll2 = marker.getLngLat(), i = nearestIdx(cb.current.v, [ll2.lng, ll2.lat]); cb.current.onHover?.(i); });
        marker.on('dragend', () => { const ll2 = marker.getLngLat(), i = nearestIdx(cb.current.v, [ll2.lng, ll2.lat]); marker.setLngLat(cb.current.v.pts[i]); cb.current.onMoveCut?.(k, i); });
      }
      markers.current.push(marker);
    };
    mk(v.pts[0], 'S', '#5a56cc', false);
    ends.forEach((s, k) => { if (k < ends.length - 1) mk(s.end, String(k + 1), dayColor(k), interactive && !!cb.current.onMoveCut, k); });
    if (!v.loop || !ends.length) mk(v.pts[v.N], '⚑', '#5a56cc', false);
  }
  function syncHuts() { const m = map.current; if (!m || !ready.current || !cb.current.v) return; m.getSource('huts').setData(hutFC(showHuts ? cb.current.v.huts : [])); }

  useEffect(sync, [v, st, interactive]);
  useEffect(syncHuts, [v, showHuts]);
  useEffect(() => {
    const m = map.current; if (!m || !ready.current || !v) return;
    m.setPaintProperty('route-line', 'line-opacity', selected >= 0 ? ['case', ['==', ['get', 'd'], selected], 1, 0.35] : 1);
    if (selected >= 0 && st?.[selected]) {
      const seg = v.pts.slice(st[selected].i0, st[selected].i1 + 1); const b = new maplibregl.LngLatBounds(seg[0], seg[0]); seg.forEach(p => b.extend(p));
      m.fitBounds(b, { padding: 60, duration: 700, maxZoom: 14 });
    }
  }, [selected, st, v]);
  useEffect(() => { const m = map.current; if (m && v && fitKey != null) m.fitBounds([[v.bbox[0], v.bbox[1]], [v.bbox[2], v.bbox[3]]], { padding: 40, duration: 600 }); }, [fitKey, v]);
  useEffect(() => {
    const m = map.current; if (!m || !v) return;
    if (hoverIdx == null) { hoverM.current?.remove(); hoverM.current = null; return; }
    if (!hoverM.current) { const e = document.createElement('div'); e.style.cssText = 'width:14px;height:14px;border-radius:50%;background:#5a56cc;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4);pointer-events:none'; hoverM.current = new maplibregl.Marker({ element: e }).setLngLat(v.pts[hoverIdx]).addTo(m); }
    else hoverM.current.setLngLat(v.pts[hoverIdx]);
  }, [hoverIdx, v]);
  useEffect(() => { const m = map.current; if (!m || !ready.current) return; for (const k of Object.keys(BASES)) m.setLayoutProperty(k, 'visibility', k === base ? 'visible' : 'none'); }, [base]);
  useEffect(() => {
    const m = map.current; if (!m || !ready.current) return;
    if (terrain) { m.setTerrain({ source: 'dem', exaggeration: 1.3 }); m.easeTo({ pitch: 60, duration: 800 }); }
    else { m.setTerrain(null); m.easeTo({ pitch: 0, duration: 600 }); }
  }, [terrain]);

  return <div style={{ position: 'relative', height, width: '100%' }}>
    <div ref={el} style={{ position: 'absolute', inset: 0 }} />
    {interactive && <div className="mapctl">
      <button className="iconbtn" aria-label="Map layers" title="Map layers" onClick={() => setMenu(o => !o)}><Icon name="layers" /></button>
      <button className="iconbtn" aria-label="Toggle 3D terrain" title="3D terrain" onClick={() => setTerrain(t => !t)} style={terrain ? { background: 'var(--soft)', color: 'var(--green)' } : null}><b style={{ fontSize: 12 }}>3D</b></button>
      <button className="iconbtn" aria-label="Show whole route" title="Show whole route" onClick={() => map.current?.fitBounds([[v.bbox[0], v.bbox[1]], [v.bbox[2], v.bbox[3]]], { padding: 40 })}><Icon name="locate" /></button>
      {menu && <div className="card" style={{ position: 'absolute', right: 48, top: 0, padding: 8, width: 150 }}>
        {Object.entries(BASES).map(([k, b]) => <button key={k} onClick={() => { setBase(k); setMenu(false); }} className="btn sm" style={{ width: '100%', justifyContent: 'flex-start', background: base === k ? 'var(--soft)' : '#fff', color: 'var(--ink)', marginBottom: 2 }}>{b.label}</button>)}
      </div>}
    </div>}
  </div>;
}
