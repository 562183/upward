import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';

// World map of all trails: route shapes plus a clickable pin at each start.
export default function OverviewMap({ trails, idx, onPick }) {
  const el = useRef(null);
  useEffect(() => {
    if (!idx) return;
    const m = new maplibregl.Map({
      container: el.current, center: [10, 30], zoom: 1.3, attributionControl: { compact: true }, cooperativeGestures: true,
      style: { version: 8, sources: { osm: { type: 'raster', tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256, attribution: '© OpenStreetMap contributors' } }, layers: [{ id: 'osm', type: 'raster', source: 'osm', paint: { 'raster-saturation': -0.6, 'raster-opacity': 0.85 } }] },
    });
    m.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
    const feats = trails.filter(t => idx[t.id]).map(t => ({ type: 'Feature', properties: { id: t.id }, geometry: { type: 'LineString', coordinates: idx[t.id].thumbPts } }));
    m.on('load', () => {
      m.resize();
      m.addSource('t', { type: 'geojson', data: { type: 'FeatureCollection', features: feats } });
      m.addLayer({ id: 't', type: 'line', source: 't', paint: { 'line-color': '#215d00', 'line-width': 3 } });
    });
    for (const t of trails) {
      const s = idx[t.id]; if (!s) continue;
      const e = document.createElement('button');
      e.style.cssText = 'width:22px;height:22px;border-radius:50%;background:#5a56cc;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.35);cursor:pointer;padding:0';
      e.setAttribute('aria-label', t.name); e.title = t.name;
      e.onclick = () => onPick(t.id);
      new maplibregl.Marker({ element: e }).setLngLat(s.thumbPts[0]).addTo(m);
    }
    const b = new maplibregl.LngLatBounds(); trails.forEach(t => idx[t.id] && b.extend(idx[t.id].thumbPts[0]));
    if (!b.isEmpty()) m.fitBounds(b, { padding: 50, maxZoom: 5, duration: 0 });
    return () => m.remove();
  }, [idx, trails, onPick]);
  return <div ref={el} style={{ position: 'absolute', inset: 0 }} />;
}
