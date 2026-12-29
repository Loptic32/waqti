/* «مصاريفي»: نضيف مصروف واحد بس، وما نلمس أي شي ثاني بمخزنه.
   الشكل متأكد منه من كود البرنامج نفسه: {id,a,c,d,n,p,t} داخل items، والفئات cats، وطرق الدفع methods. */
import {S, save} from './store.js';
import {uid} from './util.js';
export const MKEY = 'masarif.v1';
const DEF = {cats: ['أكل ومطاعم', 'قهوة', 'بقالة', 'بنزين ومواصلات', 'فواتير', 'تسوق', 'صحة', 'ترفيه'].map((name, i) => ({id: 'c' + i, name})).concat({id: 'other', name: 'أخرى'}), methods: [{id: 'cash', name: 'كاش'}, {id: 'knet', name: 'كي نت'}], lastP: 'cash', items: []};
/* نفس شرط «مصاريفي» قبل لا يقبل بياناته. إذا الشكل غريب ما نكتب فيه أبداً */
function read() { let o; try { o = JSON.parse(localStorage.getItem(MKEY)); } catch { return null; } return o && (o.v === 1 || o.v === 2) && Array.isArray(o.cats) && Array.isArray(o.items) && o.cats.some(c => c.id === 'other') ? o : null; }
export const linked = () => !!read();
export function book() { const m = read(), b = m || {...DEF, items: S.pend}; const methods = Array.isArray(b.methods) && b.methods.length ? b.methods : DEF.methods; return {cats: b.cats, methods, items: b.items, lastP: methods.some(x => x.id === b.lastP) ? b.lastP : methods[0].id}; }
export const catName = id => { const b = book(); return (b.cats.find(c => c.id === id) || b.cats.find(c => c.id === 'other') || {}).name || 'أخرى'; };
const clean = i => ({id: i.id || uid(), a: Math.round(i.a), c: i.c, d: i.d, n: String(i.n || '').slice(0, 30), p: i.p, t: i.t || Date.now()});
/* نقرا المخزن بنفس اللحظة، نضيف بالآخر، ونتأكد إن الباجي ما تغير ولا حرف قبل ما نكتب */
function edit(add, del) {
  const m = read(); if (!m) return false; const X = new Set(del || []), rest = m.items.filter(i => !X.has(i.id)), before = JSON.stringify({...m, items: rest});
  const have = new Set(rest.map(i => i.id)), L = (add || []).filter(i => !have.has(i.id)); m.items = rest.concat(L);
  const back = JSON.stringify({...m, items: m.items.filter(i => !L.includes(i))}); if (back !== before) return false;
  try { localStorage.setItem(MKEY, JSON.stringify(m)); return true; } catch { return false; }
}
/* يرجع {list, where}: «مصاريفي» إذا موجود بهالجهاز، ولا عندنا لين ما ينفتح */
export function add(list) { const L = [].concat(list).map(clean), ok = edit(L); if (ok) S.led = S.led.concat(L).slice(-300); else S.pend = S.pend.concat(L); save(); return {list: L, where: ok ? 'masarif' : 'here'}; }
/* يشيل اللي ضفناه إحنا بس */
export function remove(ids) { const X = new Set([].concat(ids)), ours = S.led.filter(i => X.has(i.id)).map(i => i.id); if (ours.length) edit([], ours); S.led = S.led.filter(i => !X.has(i.id)); S.pend = S.pend.filter(i => !X.has(i.id)); save(); }
/* إذا انفتح «مصاريفي» بعدين: ننقل اللي عندنا مرة وحدة، بدون تكرار */
export function sync() {
  const m = read(); if (!m) return 0; if (S.pend.length) { const L = S.pend.map(i => ({...i, c: m.cats.some(c => c.id === i.c) ? i.c : 'other', p: (m.methods || []).some(x => x.id === i.p) ? i.p : m.lastP || i.p})); if (edit(L)) { const n = L.length; S.led = S.led.concat(L).slice(-300); S.pend = []; save(); return n; } }
  return 0;
}
/* رجّع نسخة قديمة بـ«مصاريفي» وراحت اللي سجلناها كلها؟ نسأله قبل ما نرجعها */
export function lost() { const m = read(); if (!m || !S.led.length) return []; const h = new Set(m.items.map(i => i.id)); return S.led.some(i => h.has(i.id)) ? [] : S.led; }
export function bringBack(yes) { if (yes) edit(S.led.map(clean)); else S.led = []; save(); }
export const spent = (from, to, c) => { const b = read(), L = (b ? b.items : []).concat(S.pend); return L.reduce((t, i) => i.d >= from && i.d <= to && (!c || i.c === c) ? t + (+i.a || 0) : t, 0); };
export const known = () => linked() || S.pend.length > 0;
export const byCat = (from, to) => { const o = {}; for (const i of book().items) if (i.d >= from && i.d <= to) o[i.c] = (o[i.c] || 0) + i.a; return o; };

/* وقت داما: قراية بس من برنامج «داما» إذا موجود بنفس الجهاز */
export function dama(day) { try { const d = JSON.parse(localStorage.getItem('dama-v1'))?.days; if (!d) return null; const x = d[day] || {}; return Math.round(((+x.learn || 0) + (+x.bot || 0) + (+x.two || 0)) / 60); } catch { return null; } }
