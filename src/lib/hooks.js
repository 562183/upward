import { useEffect, useState } from 'react';
import { loadIndex, loadTrail } from './geo.js';
export function useIndex() {
  const [idx, set] = useState(null), [err, setErr] = useState(null);
  useEffect(() => { loadIndex().then(set, setErr); }, []);
  return [idx, err];
}
export function useTrail(id) {
  const [d, set] = useState(null), [err, setErr] = useState(null);
  useEffect(() => { set(null); setErr(null); if (id) loadTrail(id).then(set, setErr); }, [id]);
  return [d, err];
}
