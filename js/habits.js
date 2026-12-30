/* الحساب بس: نومك، تذكير النوم، الصلاة أول الوقت، حد القسم، أيام ورا بعض، الشهور والسنة */
import {S, log} from './store.js';
import {DAY, now, today, dayOf, weekOf, union, total, ym, monStart, monNext, monLen, iso} from './util.js';
import * as L from './line.js'; import * as P from './pray.js'; import * as G from './goals.js';

/* ليلة اليوم d: من 6 المغرب أمس لين الظهر. إذا وعى للصلاة ورجع نام خلال ساعتين، نفس النومة. والقيلولة ما تدخل */
export function night(d) {
  const a = d * DAY - 360, n = now(), U = union(L.between(a, a + 1080, true).filter(e => e.c === 'sleep' && e.k !== 't' && e.s >= a && e.s < a + 1080 && e.e <= n).map(e => [e.s, e.e])), C = [];
  for (const [s, e] of U) { const l = C[C.length - 1]; if (l && s - l.e <= 120) { l.e = e; l.m += e - s; } else C.push({s, e, m: e - s}); }
  return C.sort((x, y) => y.m - x.m)[0] || null;
}

/* أول شي باليوم d، ومتى لازم يوعى له وينام. late: ينام عقب 2 بالليل، فما له داعي نزعجه */
export function bed(d) {
  const a = d * DAY, q = S.set, f = L.dayList(d).find(e => !L.auto(e) && e.k !== 't' && e.k !== 'l' && e.c !== 'sleep' && e.s >= a + 240); if (!f) return null;
  const u = L.sec('uni'), road = f.k === 'x' ? u?.away && u.road || 0 : L.tripsIn(a, a + DAY).get(f.id)?.go || 0, wake = f.s - road - q.bedR, sleep = wake - q.bedH;
  return {f, wake, sleep, at: sleep - q.bedB, late: sleep > a + 120};
}

/* الصلوات الثلاث باليوم d: 1 أول الوقت، 2 بعده، 0 ما انكتبت، null وقتها للحين. والعصر أو العشاء بروحها تنقاس على فضيلتها */
export function firsts(d) {
  const n = now(), W = L.between(d * DAY, (d + 1) * DAY + 360, true).filter(e => e.c === 'pray' && e.s <= n);
  return P.points(d).map((p, i) => {
    const z = L.prayEnd(d, i), e = W.find(e => e.s < z && e.s >= p.s - 10); if (!e) return n < z ? null : 0;
    const from = (e.pw === 'asr' || e.pw === 'isha') && P.fadila(d).find(x => x.i === i)?.s || p.s; return e.s - from <= S.set.first ? 1 : 2;
  });
}

/* حدود الأقسام. S.lim: [{c, t دقايق, w: 1 يعني بالأسبوع}] */
const from = (l, n) => l.w ? weekOf(dayOf(n)) : dayOf(n);
export const limits = () => S.lim.filter(l => L.sec(l.c));
export const used = (l, n = now()) => L.sums(from(l, n) * DAY, (dayOf(n) + 1) * DAY, n).own[l.c] || 0;
/* المؤقت شغال على القسم: متى يوصل حده، إذا قبل ما يخلص اليوم أو الأسبوع */
export function limAt(l, n = now()) {
  const T = S.timer; if (T?.c !== l.c) return null; let left = l.t - used(l, n); if (left <= 0) return null;
  for (const [s, e, rest] of L.parts(T, n + left + DAY)) { const a = Math.max(s, n); if (rest || e <= a) continue; if (e - a >= left) return a + left <= (from(l, n) + (l.w ? 7 : 1)) * DAY ? a + left : null; left -= e - a; }
  return null;
}

/* أيام ورا بعض لكل هدف. اليومي بالأيام، والشهري بالأسابيع (نصيب الأسبوع منه). اليوم اللي ما خلص والعطلة ما يقطعون */
export const runGoals = () => S.goals.filter(g => 'dtnh'.includes(g.k));
export const reach = () => Math.max(dayOf(L.startOf()), today() - 400);
export function runs(g, W = L.between(reach() * DAY, now(), true)) {
  const t = today(), a = reach(), T = G.target(g), mine = W.filter(e => e.c === g.c && e.s <= now()), at = new Map(), week = g.k === 'h' || g.k !== 'd' && T < 26, need = g.k === 'd' ? g.t : !week ? 1 : Math.max(1, Math.round((g.k === 'h' ? T * 60 : T) * 7 / monLen(ym(t))));
  if (g.k === 't') for (const e of mine) { const d = dayOf(e.s); at.set(d, (at.get(d) || 0) + 1); }
  else if (g.k === 'n') { for (let d = a; d <= t; d++) if (G.night(g, d, d + 1)) at.set(d, 1); }
  else if (!L.sec(g.c)) for (let d = a; d <= t; d++) at.set(d, G.dayVal(g, d));
  else { const I = new Map(); for (const e of mine) for (let d = dayOf(e.s); d * DAY < e.e; d++) I.set(d, (I.get(d) || []).concat([[Math.max(e.s, d * DAY), Math.min(e.e, (d + 1) * DAY)]])); for (const [d, U] of I) at.set(d, total(union(U))); }
  const val = d => at.get(d) || 0, step = week ? 7 : 1; let n = 0, best = 0;
  for (let u = week ? weekOf(a) : a; u <= t; u += step) { let v = 0, off = false; for (let d = u; d < u + step; d++) { v += val(d); off ||= !!L.offOn(d); } if (v >= need) best = Math.max(best, ++n); else if (u + step <= t && !off) n = 0; }
  return {n, best, week, need, sq: Array.from({length: 28}, (_, i) => val(t - 27 + i) >= (week ? 1 : need))};
}

/* شهر بشهر: آخر 6. والفرق عن الشهر اللي قبله لين نفس اليوم، عشان يكون عادل */
export function months(n = 6) {
  const m = ym(today()), K = Array.from({length: n}, (_, i) => monNext(m, i - n + 1)), by = K.map(k => L.sums(monStart(k) * DAY, monStart(monNext(k)) * DAY).by), a = monStart(K[n - 2]) * DAY, prev = L.sums(a, Math.min(a + now() - monStart(m) * DAY, monStart(m) * DAY)).by;
  const all = {}; for (const b of by) for (const c in b) if (c !== 'road') all[c] = (all[c] || 0) + b[c]; return {K, by, prev, rank: Object.keys(all).sort((x, y) => all[y] - all[x])};
}

/* السنة: مجموع كل قسم، وأرقام منها. الفاضي ما يطلع */
export function year(y) {
  const a = monStart(y + '-01'), b = monStart(y + 1 + '-01'), t = today(), M = Array.from({length: 12}, (_, i) => `${y}-${String(i + 1).padStart(2, '0')}`).filter(k => monStart(k) <= t), R = M.map(k => L.sums(monStart(k) * DAY, monStart(monNext(k)) * DAY)), by = {}, n = {};
  for (const r of R) { for (const c in r.by) by[c] = (by[c] || 0) + r.by[c]; for (const c in r.n) n[c] = (n[c] || 0) + r.n[c]; }
  const N = []; for (let d = a; d <= Math.min(t, b - 1); d++) { const z = night(d); if (z) N.push(z.m); }
  const top = c => { const V = R.map(r => r.by[c] || 0), x = Math.max(...V); return x > 0 ? M[V.indexOf(x)] : ''; }, days = new Set(log.filter(e => e.c === 'study' && e.s >= a * DAY && e.s < b * DAY).map(e => dayOf(e.s))); let run = 0, best = 0; for (let d = a; d <= Math.min(t, b - 1); d++) { run = days.has(d) ? run + 1 : 0; best = Math.max(best, run); }
  const go = Object.keys(n).filter(c => L.sec(c) && !['sleep', 'eat', 'pray', 'study', 'uni', 'swim', 'hw'].includes(c)).sort((x, z) => n[z] - n[x]), often = n.gym && L.sec('gym') ? 'gym' : go[0] || '';
  /* الهدف ما ينكتب معاه متى انحط، فنحسب من شهر بداية البرنامج. وهالشهر ينحسب إذا تحقق بس */
  let ok = 0, of = 0; for (const k of M) if (k >= ym(S.since)) for (const g of G.monthly()) { const v = G.value(g, k), cur = k === ym(t), hit = g.k === 'm' ? !cur && v.pct <= 100 : v.pct >= 100; if (hit) ok++; if (hit || !cur) of++; }
  return {by, rank: Object.keys(by).filter(c => c !== 'road').sort((x, z) => by[z] - by[x]), best: top('study'), run: best, sleep: N.length ? Math.round(N.reduce((s, x) => s + x, 0) / N.length) : 0, often, times: n[often] || 0, exams: S.exams.filter(x => x.date && x.date.startsWith(y + '-') && x.date < iso(t)).length, ok, of};
}
