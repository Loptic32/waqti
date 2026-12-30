/* الحفظ: الخفيف بـ localStorage، وسجل الوقت بـ IndexedDB. كله على هالجهاز بس. */
import {today, uid, now} from './util.js'; import {PRE} from './data.js';
export const KEY = 'waqti.v1', PRAY = 'waqti.pray';
const DEF = () => ({v: 4, since: today(), from: 0, mat: today(), look: 'a', ready: 0, secs: [], words: {}, subs: [], week: [], exams: [], hw: [], goals: [], big: [], rep: [], off: [], lists: [], lim: [], snz: [], timer: null, hold: null, skip: {}, bk: '', pend: [], led: [], seen: {}, dev: null,
  set: {remind: 1, push: 0, hide: 0, pray: 1, plan: 1, exam: 1, night: 1, morn: 1, timer: 1, before: 10, lead: 5, prayB: 0, forget: 0, nightAt: 1290, mornAt: 390, examAt: 1200, pl: [15, 20, 20, 15], pom: [25, 5, 4], snz: 10, more: 15, bed: 0, bedH: 420, bedB: 30, bedR: 60, limB: 15, first: 30, low: 390}});
/* أي نسخة قديمة تتحول للشكل اليديد بدون ما يضيع شي */
export function migrate(s) {
  if (!s || typeof s !== 'object' || Array.isArray(s) || !(s.v >= 1)) return null;
  const d = DEF(), o = {...d, ...s, set: {...d.set, ...(s.set || {})}};
  for (const k of ['secs', 'subs', 'week', 'exams', 'hw', 'goals', 'big', 'rep', 'off', 'lists', 'lim', 'snz', 'pend', 'led']) if (!Array.isArray(o[k])) o[k] = [];
  if (!Number.isFinite(o.mat)) o.mat = today();
  for (const k of ['before', 'lead', 'prayB', 'forget', 'nightAt', 'mornAt', 'examAt', 'bedB', 'bedR', 'limB']) if (!(o.set[k] >= 0)) o.set[k] = d.set[k];
  for (const k of ['snz', 'more', 'bedH', 'first', 'low']) if (!(o.set[k] > 0)) o.set[k] = d.set[k];
  if (!Array.isArray(o.set.pl) || o.set.pl.length !== 4 || !o.set.pl.every(m => m > 0)) o.set.pl = d.set.pl;
  for (const k of ['words', 'skip', 'seen']) if (!o[k] || typeof o[k] !== 'object' || Array.isArray(o[k])) o[k] = {};
  if (!'abc'.includes(o.look) || !o.look) o.look = 'a';
  for (const e of o.exams) { if (!Array.isArray(e.done)) e.done = []; if (!Array.isArray(e.at)) e.at = []; }
  for (const h of o.hw) if (!Array.isArray(h.at)) h.at = [];
  for (const x of o.subs) { x.abs = (Array.isArray(x.abs) ? x.abs : []).filter(a => a && /^\d{4}-\d\d-\d\d$/.test(a.d)); x.gr = (Array.isArray(x.gr) ? x.gr : []).filter(g => g && g.m > 0 && g.s >= 0); }
  for (const x of o.secs) if (!Array.isArray(x.w)) x.w = [];
  o.rep = o.rep.filter(r => r && r.id && Array.isArray(r.days) && r.days.length && Number.isFinite(r.a) && r.b > r.a);
  o.off = o.off.filter(x => x && x.id && /^\d{4}-\d\d-\d\d$/.test(x.a) && /^\d{4}-\d\d-\d\d$/.test(x.b) && x.b >= x.a);
  o.lists = o.lists.filter(l => l && l.id && typeof l.n === 'string' && Array.isArray(l.it)); for (const l of o.lists) l.it = l.it.filter(x => x && x.id && typeof x.n === 'string');
  o.lim = o.lim.filter(l => l && typeof l.c === 'string' && l.t > 0);
  /* قبل 3 كان القسم «سباحة» وله طريق. المقصود يتسبح بالبيت */
  if (s.v < 3) for (const x of o.secs) if (x.id === 'swim' && x.n === 'سباحة') { x.n = 'شاور'; x.away = 0; x.road = 0; }
  /* 4: «راحة» و«أخرى» بآخر الأقسام */
  if (s.v < 4 && o.secs.length) for (const id of ['rest', 'misc']) { const p = PRE.find(z => z.id === id); if (!o.secs.some(x => x.id === id || x.n === p.n)) o.secs.push({id, n: p.n, ic: p.ic, w: [], away: 0, road: 0}); }
  if (!o.hold || !Number.isFinite(o.hold.p) || typeof o.hold.c !== 'string') o.hold = null;
  o.v = Math.max(4, s.v); return o;
}
export let S = DEF(), log = [], prayFile = null;
const subs = new Set(); export const onChange = f => subs.add(f); const tell = () => subs.forEach(f => f());
export let full = false;
function write() { try { localStorage.setItem(KEY, JSON.stringify(S)); full = false; } catch { full = true; } }
export const save = () => { write(); tell(); };

/* ---------- سجل الوقت ---------- */
let dbp; const db = () => dbp ||= new Promise((ok, no) => { const r = indexedDB.open('waqti', 1); r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('log')) d.createObjectStore('log', {keyPath: 'id'}); if (!d.objectStoreNames.contains('kv')) d.createObjectStore('kv'); }; r.onsuccess = () => { r.result.onclose = () => { dbp = null; }; r.result.onversionchange = () => { r.result.close(); dbp = null; }; ok(r.result); }; r.onerror = () => { dbp = null; no(r.error); }; });
const tx = async (st, mode, f) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction(st, mode), q = f(t.objectStore(st)); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }); };
export const kvGet = k => tx('kv', 'readonly', s => s.get(k)).catch(() => undefined), kvSet = (k, v) => tx('kv', 'readwrite', s => s.put(v, k));
const chan = 'BroadcastChannel' in self ? new BroadcastChannel('waqti') : null;
let queue = Promise.resolve(); export const settled = () => queue;
const put = f => { queue = queue.then(() => tx('log', 'readwrite', f)).then(() => chan && chan.postMessage('log')).catch(() => { full = true; tell(); }); return queue; };
const okE = e => e && typeof e.id === 'string' && Number.isFinite(e.s) && Number.isFinite(e.e) && e.e > e.s && typeof e.c === 'string';
export function addE(list) { const L = [].concat(list).map(e => ({id: uid(), t: Date.now(), ...e})); log.push(...L); put(s => { L.forEach(e => s.put(e)); }); tell(); return L; }
export function delE(ids) { const X = new Set([].concat(ids)); log = log.filter(e => !X.has(e.id)); put(s => { X.forEach(i => s.delete(i)); }); tell(); }
export function setE(id, ch) { const e = log.find(x => x.id === id); if (!e) return; Object.assign(e, ch); const c = {...e}; put(s => { s.put(c); }); tell(); }
export const getE = id => log.find(e => e.id === id);
/* لقطة قبل التغيير، عشان «تراجع» يرجع كل شي مثل ما كان */
export function snap() { const a = JSON.stringify(S), b = log.map(e => ({...e})); return () => { const add = new Set(log.map(e => e.id)); S = migrate(JSON.parse(a)); log = b.map(e => ({...e})); put(s => { b.forEach(e => { s.put(e); add.delete(e.id); }); add.forEach(i => s.delete(i)); }); save(); }; }
async function readLog() { const L = await tx('log', 'readonly', s => s.getAll()).catch(() => []); log = (L || []).filter(okE); }

/* ---------- مواقيت الصلاة ---------- */
export function setPray(o) { prayFile = o; if (o) localStorage.setItem(PRAY, JSON.stringify(o)); else localStorage.removeItem(PRAY); tell(); }

export async function load() {
  try { S = migrate(JSON.parse(localStorage.getItem(KEY))) || DEF(); } catch { S = DEF(); }
  try { const p = JSON.parse(localStorage.getItem(PRAY)); prayFile = p && p.days ? p : null; } catch { prayFile = null; }
  await readLog(); write();
  addEventListener('storage', e => { if (e.key === KEY && e.newValue) { try { S = migrate(JSON.parse(e.newValue)) || S; tell(); } catch {} } if (e.key === PRAY) { try { prayFile = JSON.parse(e.newValue); } catch { prayFile = null; } tell(); } });
  if (chan) chan.onmessage = async e => { if (e.data === 'log') { await readLog(); tell(); } };
  navigator.storage?.persist?.().catch(() => {});
}

/* ---------- النسخة الاحتياطية ---------- */
export const dump = () => ({app: 'waqti', v: 1, at: now(), state: {...S, dev: null}, log, pray: prayFile});
export function check(txt) {
  let o; try { o = JSON.parse(txt); } catch { return null; } if (!o || o.app !== 'waqti' || !o.state) return null;
  const st = migrate(JSON.parse(JSON.stringify(o.state))); if (!st) return null;
  return {at: Number.isFinite(o.at) ? o.at : null, state: st, log: (Array.isArray(o.log) ? o.log : []).filter(okE), pray: o.pray && o.pray.days ? o.pray : null};
}
export async function restore(b) {
  const dev = S.dev; S = {...b.state, dev}; log = b.log.map(e => ({...e})); const L = log.map(e => ({...e}));
  await put(s => { s.clear(); L.forEach(e => s.put(e)); }); if (b.pray) setPray(b.pray); else setPray(null); save();
}
export async function wipe() { S = DEF(); log = []; await put(s => { s.clear(); }); setPray(null); save(); }
