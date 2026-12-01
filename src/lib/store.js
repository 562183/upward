// Plans and gear storage: browser storage always, Supabase when configured and signed in.
import { createClient } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';

const URL_ = import.meta.env.VITE_SUPABASE_URL, KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
export const supabase = URL_ && KEY ? createClient(URL_, KEY) : null;
export const hasBackend = !!supabase;
export const googleEnabled = import.meta.env.VITE_AUTH_GOOGLE === '1';

const ls = {
  get(k, d) { try { const v = localStorage.getItem('upward.' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('upward.' + k, JSON.stringify(v)); } catch {} },
};
export { ls };
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36));

// ---------- auth ----------
let session = null; const subs = new Set();
if (supabase) {
  supabase.auth.getSession().then(({ data }) => { session = data.session; subs.forEach(f => f(session)); if (session) migrateLocal(); });
  supabase.auth.onAuthStateChange((_e, s) => { const was = session; session = s; subs.forEach(f => f(s)); if (s && !was) migrateLocal(); });
}
export function useSession() {
  const [s, set] = useState(session);
  useEffect(() => { subs.add(set); set(session); return () => subs.delete(set); }, []);
  return s;
}
export const currentUser = () => session?.user || null;
export async function signInEmail(email) {
  const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + '/plans' } });
  if (error) throw error;
}
export async function signInGoogle() {
  const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + '/plans' } });
  if (error) throw error;
}
export const signOut = () => supabase?.auth.signOut();

// ---------- plans ----------
const pack = p => ({ trailId: p.trailId, start: p.start || '', reverse: !!p.reverse, cuts: p.cuts, beds: p.beds || {}, notes: p.notes || {}, checklist: p.checklist || {} });
const fromRow = r => ({ id: r.id, title: r.title, isPublic: r.is_public, shareId: r.share_id, owner: r.owner, updated: r.updated_at, ...r.data, remote: true });

export async function listPlans() {
  if (supabase && session) {
    const { data, error } = await supabase.from('plans').select('*').order('updated_at', { ascending: false });
    if (error) throw error;
    return data.map(fromRow);
  }
  return ls.get('plans', []).sort((a, b) => (b.updated || '').localeCompare(a.updated || ''));
}
export async function getPlan(id) {
  if (supabase && session) {
    const { data, error } = await supabase.from('plans').select('*').eq('id', id).maybeSingle();
    if (error) throw error; if (data) return fromRow(data);
  }
  return ls.get('plans', []).find(p => p.id === id) || null;
}
export async function savePlan(p) {
  const updated = new Date().toISOString();
  if (supabase && session) {
    const row = { title: p.title, data: pack(p), updated_at: updated };
    if (p.id && p.remote) {
      const { data, error } = await supabase.from('plans').update(row).eq('id', p.id).select().single();
      if (error) throw error; return fromRow(data);
    }
    const { data, error } = await supabase.from('plans').insert({ ...row, owner: session.user.id }).select().single();
    if (error) throw error; return fromRow(data);
  }
  const list = ls.get('plans', []); const id = p.id || uid();
  const rec = { ...pack(p), id, title: p.title, updated };
  const i = list.findIndex(x => x.id === id); i >= 0 ? list[i] = rec : list.push(rec); ls.set('plans', list);
  return rec;
}
export async function deletePlan(id) {
  if (supabase && session) { const { error } = await supabase.from('plans').delete().eq('id', id); if (error) throw error; return; }
  ls.set('plans', ls.get('plans', []).filter(p => p.id !== id));
}
export async function setPublic(id, on) {
  const { data, error } = await supabase.from('plans').update({ is_public: on }).eq('id', id).select().single();
  if (error) throw error; return fromRow(data);
}
export async function getShared(shareId) {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('get_shared_plan', { sid: shareId });
  if (error) throw error; return data && data[0] ? fromRow(data[0]) : null;
}
export async function listMembers(planId) {
  const { data, error } = await supabase.from('plan_members').select('email, role').eq('plan_id', planId);
  if (error) throw error; return data;
}
export async function addMember(planId, email, role = 'editor') {
  const { error } = await supabase.from('plan_members').upsert({ plan_id: planId, email: email.toLowerCase().trim(), role });
  if (error) throw error;
}
export async function removeMember(planId, email) {
  const { error } = await supabase.from('plan_members').delete().eq('plan_id', planId).eq('email', email);
  if (error) throw error;
}
async function migrateLocal() {
  const local = ls.get('plans', []); if (!local.length || !session) return;
  for (const p of local) { try { await supabase.from('plans').insert({ title: p.title, data: pack(p), owner: session.user.id }); } catch {} }
  ls.set('plans', []); ls.set('plans_migrated', local.length);
}

// share links that work without an account: plan encoded in the URL
export function encodeShare(p) {
  const s = JSON.stringify({ t: p.trailId, c: p.cuts, s: p.start || '', r: p.reverse ? 1 : 0, b: p.beds || {}, n: p.title });
  return btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
export function decodeShare(str) {
  try {
    const o = JSON.parse(decodeURIComponent(escape(atob(str.replace(/-/g, '+').replace(/_/g, '/')))));
    return { trailId: o.t, cuts: o.c, start: o.s, reverse: !!o.r, beds: o.b || {}, title: o.n };
  } catch { return null; }
}

// ---------- gear ----------
export async function loadGear() {
  if (supabase && session) {
    const { data } = await supabase.from('gear_lists').select('data').eq('owner', session.user.id).maybeSingle();
    if (data?.data) return data.data;
  }
  return ls.get('gear', null);
}
export async function saveGear(g) {
  ls.set('gear', g);
  if (supabase && session) await supabase.from('gear_lists').upsert({ owner: session.user.id, data: g, updated_at: new Date().toISOString() });
}
