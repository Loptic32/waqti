/* الامتحانات: النسبة، الباجي، كل كم يوم، وأوقات التنبيه */
import {S, log} from './store.js';
import {DAY, today, near, fromIso, toMin, cnt, days, span, now, dayText, clockAP, dayOf, union, total} from './util.js';
export const U = {ch: ['شابتر', 'شابترين', 'شابترات'], sec: ['سكشن', 'سكشنين', 'سكاشن'], page: ['صفحة', 'صفحتين', 'صفحات']};
export const units = (n, u) => cnt(n, ...(U[u] || U.ch));
export const find = id => S.exams.find(x => x.id === id);
const w = x => x.secs && x.secs.length === x.done.length ? x.secs : x.done.map(() => 1);
export const calc = (done, x) => { const W = w({...x, done}), T = W.reduce((a, b) => a + b, 0); return T ? Math.round(done.reduce((s, d, i) => s + d * W[i], 0) / T * 1000) / 10 : 0; };
export const pct = x => x.done.length ? calc(x.done, x) : null;
export const left = x => x.done.filter(d => d < 1).length;
export const daysTo = x => x.date ? fromIso(x.date) - today() : null;
export const over = x => { const d = daysTo(x); return d !== null && (d < 0 || d === 0 && x.time && toMin(x.time) + 60 < now() % DAY); };
export const upcoming = () => S.exams.filter(x => !over(x)).sort((a, b) => (a.date || '9') < (b.date || '9') ? -1 : 1);
export const old = () => S.exams.filter(over).sort((a, b) => a.date < b.date ? 1 : -1);
/* شابتر كل ٦ أيام وتخلص */
export function pace(x) {
  const L = left(x), d = daysTo(x), u = U[x.unit] || U.ch; if (!x.done.length || d === null) return ''; if (!L) return 'خلصته كله، راجع'; if (d <= 0) return 'باقي ' + units(L, x.unit); const e = Math.floor(d / L);
  return e >= 2 ? `${u[0]} كل ${days(e)} وتخلص` : e === 1 ? `${u[0]} كل يوم وتخلص` : `${units(Math.ceil(L / d), x.unit)} باليوم وتخلص`;
}
export const paceLong = x => { const L = left(x), d = daysTo(x), u = U[x.unit] || U.ch; if (d === null) return ''; const a = d > 0 ? cnt(d, 'يوم واحد', 'يومين', 'أيام', 'يوم') + ' على الامتحان. ' : d === 0 ? 'الامتحان اليوم. ' : ''; if (!L || d <= 0) return a; const e = Math.floor(d / L); return a + (e >= 1 ? `خلّص ${u[0]} كل ${e === 1 ? 'يوم' : days(e)}.` : `خلّص ${units(Math.ceil(L / d), x.unit)} باليوم.`); };
/* قبلها بأيام كاملة: الساعة اللي حطها (٨ بالليل). غيرها: بالضبط */
/* الواجب نفس الشي، بس يومه due، وبدون ساعة يعني لين آخر اليوم */
export const dueOf = x => x.date || x.due;
export const alertAt = (x, m) => m >= DAY && m % DAY === 0 ? (fromIso(dueOf(x)) - m / DAY) * DAY + S.set.examAt : fromIso(dueOf(x)) * DAY + (x.time ? toMin(x.time) : x.due ? DAY : 480) - m;
export const alertName = m => m === 10080 ? 'أسبوع' : m === 20160 ? 'أسبوعين' : m % DAY === 0 ? days(m / DAY) : span(m);
export const alertBefore = m => { const n = alertName(m); return /^\d/.test(n) ? 'قبلها بـ ' + n : 'قبلها ب' + n; };
export const alertText = (x, m) => { const t = alertAt(x, m); return dayText(dayOf(t)) + '، ' + clockAP(t) + (t < now() ? ' (فات)' : ''); };
/* شكثر درس له */
export function studied(x, from, to) { if (!x.sub) return 0; return total(union(log.filter(e => e.sub === x.sub && e.c !== 'road' && e.s < to && e.e > from).map(e => [Math.max(e.s, from), Math.min(e.e, to)]))); }
export const week7 = x => { const t = today(), n = now(); return Array.from({length: 7}, (_, i) => studied(x, (t - 6 + i) * DAY, Math.min((t - 5 + i) * DAY, n))); };
export const all = x => studied(x, 0, now());
export const hwWhen = h => h.due ? near(fromIso(h.due)) + (h.time ? '، ' + time12(h.time) : '') : 'بدون موعد';
export const whenText = x => (dueOf(x) ? dayText(fromIso(dueOf(x))) : 'بدون يوم') + (x.time ? '، ' + time12(x.time) : '');
export const time12 = t => { const m = toMin(t), h = Math.floor(m / 60); return (h % 12 || 12) + ':' + String(m % 60).padStart(2, '0') + ' ' + (h < 12 ? 'الصبح' : h < 15 ? 'الظهر' : h < 18 ? 'العصر' : 'بالليل'); };
export const restText = x => { const u = U[x.unit] || U.ch, o = x.done.map((d, i) => d < 1 ? i + 1 : 0).filter(Boolean); if (!o.length) return 'ما بقى شي'; if (o.length > 6 || x.unit === 'page') return 'باقي ' + units(o.length, x.unit); return 'باقي ' + u[0] + ' ' + o.map((n, i) => (i ? 'و' : '') + n).join(' '); };
