/* الأهداف: تنحسب بروحها من الوقت والمصاريف */
import {S, log} from './store.js';
import {DAY, ym, today, now, monStart, monNext, monLen, iso, hrs, times, cnt, kdS, dayOf, MON, fromIso, mins, span} from './util.js';
import * as L from './line.js'; import * as M from './money.js'; import * as X from './exams.js';
export const target = (g, m = ym(today())) => { let t = g.t; for (const k of Object.keys(g.by || {}).sort()) if (k <= m) t = g.by[k]; return t; };
export const hourName = h => { const m = Math.round(h % 24 * 60); return (Math.floor(m / 60) % 12 || 12) + (m % 60 ? ':' + String(m % 60).padStart(2, '0') : ''); };
export const night = (g, a, b) => { const H = g.h <= 6 ? g.h + 24 : g.h, seen = new Set(); for (const e of log) if (e.c === 'sleep' && e.k !== 'r') { const d = dayOf(e.s - 720), x = e.s - d * DAY; if (e.s <= now() && x >= 1080 && x <= H * 60 && d >= a && d < b) seen.add(d); } return seen.size; };
export function value(g, m = ym(today())) {
  const a = monStart(m), b = monStart(monNext(m)), t = target(g, m); let v = 0, text = '';
  if (g.k === 'd') { const x = dayVal(g); return {v: x, t: g.t, pct: Math.round(x / g.t * 100), text: `اليوم ${x} من ${mins(g.t)}`}; }
  if (g.k === 'h') { v = L.sumOf(g.c, a * DAY, b * DAY) / 60; text = `${hrs(v * 60)} من ${t} ساعة`; }
  else if (g.k === 't') { v = L.sums(a * DAY, b * DAY).n[g.c] || 0; text = `${v} من ${times(t)}`; }
  else if (g.k === 'n') { v = night(g, a, b); text = `${cnt(v, 'ليلة', 'ليلتين', 'ليالي', 'ليلة')} من ${t}`; }
  else if (g.k === 'm') { v = M.spent(iso(a), iso(b - 1), g.mc) / 1000; text = `<span class="wd">صرفت </span>${kdS(Math.round(v * 1000))} من ${t} د.ك`; }
  else if (g.k === 'w') { const H = S.hw.filter(x => x.due && ym(fromIso(x.due)) === m && (x.done || x.due < iso(today()))), ok = H.filter(x => x.done && x.done <= x.due).length; return {v: ok, t: H.length, pct: H.length ? Math.round(ok / H.length * 100) : 0, text: H.length ? `${ok} من ${H.length}` : 'ما في واجبات للحين'}; }
  else if (g.k === 'x') { const x = X.find(g.x); return {v: 0, t: 100, pct: x ? Math.round(X.pct(x) || 0) : 0, text: x ? X.whenText(x) : 'انشال'}; }
  return {v, t, pct: t ? Math.round(v / t * 100) : 0, text};
}
const DO = {study: 'أدرس', swim: 'أتسبح', gym: 'أتمرن', read: 'أقرا', pray: 'أصلي', sleep: 'أنام', work: 'أداوم'};
export const name = g => { const t = target(g), c = DO[g.c] || L.cat(g.c).n; if (g.k === 'd') return dayName(g) + ' ' + span(g.t); if (g.n) return g.n; return g.k === 'h' ? `${c} ${t} ساعة` : g.k === 't' ? `${c} ${times(t)}` : g.k === 'n' ? `أنام قبل ${hourName(g.h)}` : g.k === 'm' ? `${g.mc ? M.catName(g.mc) : 'مصاريفي'} تحت ${t}` : 'هدف'; };
export const icon = g => g.k === 'm' ? 'money' : g.k === 'n' ? 'sleep' : g.k === 'x' ? 'exam' : g.k === 'w' ? 'hw' : g.c;
/* هدف الامتحان والواجبات يطلع بصفحة الهدف العام بس */
export const monthly = () => S.goals.filter(g => g.k !== 'x' && g.k !== 'w' && g.k !== 'd');
/* اليومية: دقايق كل يوم. وداما تنقرا من لعبة «داما» إذا على نفس التلفون */
export const daily = () => S.goals.filter(g => g.k === 'd');
export const dayVal = (g, d = today()) => g.c === 'dama' && !L.sec('dama') ? M.dama(iso(d)) || 0 : Math.round(L.sumOf(g.c, d * DAY, (d + 1) * DAY));
export const dayName = g => g.n || (g.c === 'dama' && !L.sec('dama') ? 'داما' : L.cat(g.c).n);
export const serve = b => S.goals.filter(g => g.big === b.id);
/* الشهور اللي طافت: أول هدف ينعد بالساعات أو المرات */
export function history(b, n = 4) { const g = serve(b).find(x => x.k === 'h') || serve(b).find(x => x.k !== 'x' && x.k !== 'w' && x.k !== 'd'); if (!g) return null; const m = ym(today()); return {g, L: Array.from({length: n}, (_, i) => monNext(m, i - n + 1)).map(k => ({k, n: MON[+k.slice(5) - 1], v: Math.round(value(g, k).v)}))}; }
export const what = g => g.k === 'h' ? 'ساعات ' + ('ال' + L.cat(g.c).n).replace(/^الال/, 'ال') : g.k === 't' ? 'مرات ' + L.cat(g.c).n : g.k === 'n' ? 'ليالي' : 'د.ك';
/* اقتراح الشهر الجاي: ينحسب من شغله هالشهر */
export function propose(g) { const m = ym(today()), nx = monNext(m); if (g.by && g.by[nx] !== undefined) return null; const t = target(g, m), {v, pct} = value(g, m), d = today() - monStart(m) + 1; if (d < 20) return null; const full = v / d * monLen(m), step = g.k === 'h' ? 5 : 1; let p; if (g.k === 'm') p = pct > 100 ? Math.ceil(v / 5) * 5 : Math.max(5, Math.floor(full / 5) * 5); else p = full >= t * .85 ? t + step : Math.max(step, Math.round(full * 1.1 / step) * step); if (p === t || g.k === 'x' || g.k === 'w') return null; return {m: nx, t, p, unit: g.k === 'h' ? 'ساعة' : g.k === 't' ? 'مرة' : g.k === 'n' ? 'ليلة' : 'د.ك'}; }
/* اقتراحات من آخر أسبوع، على حسب أقسامه هو */
export function suggest() {
  const t = today(), a = (t - 7) * DAY, b = t * DAY, s = L.sums(a, b), out = [], has = (k, c) => S.goals.some(g => g.k === k && (!c || g.c === c || g.mc === c)), mdays = monLen(ym(t));
  if (L.sec('sleep') && !has('n')) { const n = night({h: 23}, t - 7, t); if (n < 7) out.push({ic: 'sleep', n: 'أنام قبل 11', d: n ? cnt(Math.min(7, n + 2), 'ليلة', 'ليلتين', 'ليالي') + ' بالأسبوع' : '3 ليالي بالأسبوع', g: {k: 'n', c: 'sleep', h: 23, t: Math.round((n ? Math.min(7, n + 2) : 3) / 7 * mdays)}}); }
  if (L.sec('pray') && !has('t', 'pray')) out.push({ic: 'pray', n: 'قرآن 10 دقايق', d: 'كل يوم بعد الفجر', g: {k: 't', c: 'pray', n: 'قرآن 10 دقايق', t: mdays}});
  const w = L.sec('wife'); if (w && !has('t', 'wife')) out.push({ic: 'wife', n: 'طلعة مع ' + w.n, d: 'مرة بالأسبوع', g: {k: 't', c: 'wife', n: 'طلعة مع ' + w.n, t: 4}});
  const f = M.byCat(iso(t - 30), iso(t - 1)), top = Object.entries(f).filter(x => x[0] !== 'other').sort((x, y) => y[1] - x[1]).find(x => /قهوة|مطاعم|تسوق|ترفيه/.test(M.catName(x[0])) && !has('m', x[0])); if (top && top[1] >= 5000) { const p = Math.max(5, Math.floor(top[1] * .85 / 5000) * 5); out.push({ic: 'money', n: `${M.catName(top[0])} أقل من ${p} د.ك`, d: 'بالشهر، من مصاريفي', g: {k: 'm', mc: top[0], t: p, n: `${M.catName(top[0])} أقل من ${p}`}}); }
  const cd = new Set(S.week.filter(x => x.sub && !x.ram).map(x => x.d)).size; if (cd && !S.goals.some(g => g.n === 'أخلص المحاضرة بيومها')) out.push({ic: 'uni', n: 'أخلص المحاضرة بيومها', d: 'كل يوم فيه جامعة', g: {k: 't', c: 'study', n: 'أخلص المحاضرة بيومها', t: Math.round(cd * mdays / 7)}});
  if (L.sec('study') && !has('h', 'study')) { const h = (s.by.study || 0) / 60, p = Math.max(10, Math.ceil((h ? h * 1.1 : 5) * mdays / 7 / 5) * 5); out.push({ic: 'study', n: `أدرس ${p} ساعة`, d: h ? `آخر أسبوع درست ${hrs(h * 60)} ساعة` : 'بالشهر', g: {k: 'h', c: 'study', t: p, n: ''}}); }
  for (const c of ['gym']) if (L.sec(c) && !has('t', c)) { const k = s.n[c] || 0; out.push({ic: c, n: `${DO[c]} ${times(Math.max(4, (k + 1) * 4))}`, d: k ? `آخر أسبوع ${times(k)}` : 'مرة بالأسبوع', g: {k: 't', c, t: Math.max(4, (k + 1) * 4)}}); }
  return out.slice(0, 5);
}
