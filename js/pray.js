/* مواقيت الصلاة من ملف الشخص بس. بدون ملف ما نعرض ولا وقت. */
import {prayFile} from './store.js';
import {iso, DAY, latin, fromIso} from './util.js';
const mm = (s, pm) => { const m = /(\d{1,2})[:.](\d{2})/.exec(latin(s)); if (!m) return null; let h = +m[1]; if (h > 23 || +m[2] > 59) return null; if (/م|pm/i.test(s) && h < 12) h += 12; if (pm && h < pm) h += 12; return h * 60 + +m[2]; };
const KEYS = ['fajr', 'subh', 'sunrise', 'dhuhr', 'sunset', 'maghrib', 'imsak', 'asr_fadila', 'isha_fadila'];
const one = d => { if (!d) return null; const r = {fajr: mm(d.fajr ?? d.subh), subh: mm(d.subh ?? d.fajr), sunrise: mm(d.sunrise), dhuhr: mm(d.dhuhr, 10), sunset: mm(d.sunset ?? d.maghrib, 12), maghrib: mm(d.maghrib, 12), imsak: mm(d.imsak), af: mm(d.asr_fadila, 12), sf: mm(d.isha_fadila, 12)}; return r.fajr !== null && r.dhuhr !== null && r.maghrib !== null ? r : null; };
/* يتأكد من الملف ويرجع المفيد منه */
export function readFile(txt) {
  let o; try { o = JSON.parse(txt.replace(/^\uFEFF/, '')); } catch { return null; } const D = o && o.days; if (!D || typeof D !== 'object') return null; const days = {};
  for (const k in D) if (/^\d{4}-\d\d-\d\d$/.test(k) && one(D[k])) days[k] = Object.fromEntries(KEYS.filter(x => D[k][x] != null).map(x => [x, String(D[k][x])]));
  const L = Object.keys(days).sort(); return L.length ? {days, from: L[0], to: L[L.length - 1], n: L.length} : null;
}
export const at = day => one(prayFile?.days?.[iso(day)]);
/* نص الليل: نص المدة من الغروب لين فجر باجر */
export function midnight(day) { const a = at(day), b = at(day + 1); return a && b && a.sunset !== null ? Math.round((a.sunset + b.fajr + DAY) / 2) : null; }
export function state(day) { if (!prayFile) return 'none'; if (at(day)) return 'ok'; const L = Object.keys(prayFile.days).sort(); return fromIso(L[L.length - 1]) < day ? 'ended' : 'gap'; }
export const lastDay = () => { const L = prayFile && Object.keys(prayFile.days).sort(); return L && L.length ? fromIso(L[L.length - 1]) : null; };
/* الصلوات الثلاث كمواعيد: الظهر مع العصر، والمغرب مع العشا */
export const points = day => { const p = at(day); return p ? [['صلاة الصبح', p.subh], ['صلاة الظهرين', p.dhuhr], ['صلاة العشائين', p.maghrib]].map(([n, m], i) => ({id: 'pr:' + day + ':' + i, s: day * DAY + m, e: day * DAY + m, c: 'pray', n, k: 'pr', f: fadila(day).find(x => x.i === i)})) : []; };
/* فضيلة العصر والعشاء، إذا موجودة بالملف. i: أي صلاة تتبعها، of: وقت الصلاة نفسها */
export const fadila = day => { const p = at(day); return p ? [['فضيلة العصر', p.af, 1, p.dhuhr], ['فضيلة العشاء', p.sf, 2, p.maghrib]].filter(x => x[1] !== null && x[1] > x[3]).map(([n, m, i, o]) => ({id: 'pf:' + day + ':' + i, s: day * DAY + m, e: day * DAY + m, c: 'pray', n, k: 'pr', i, of: day * DAY + o})) : []; };
/* وقت المشهد. بدون ملف نستعمل ساعات ثابتة حق الصورة بس، وما تنكتب بمكان */
export function part(m) { const day = Math.floor(m / DAY), x = m - day * DAY, p = at(day), f = p ? p.fajr : 300, r = p && p.sunrise !== null ? p.sunrise : f + 85, s = p && p.sunset !== null ? p.sunset : p ? p.maghrib - 15 : 1050, g = p ? p.maghrib : 1065; return x < f ? 'night' : x < r + 60 ? 'fajr' : x < 840 ? 'duhr' : x < s - 30 ? 'asr' : x < g + 30 ? 'maghrib' : 'night'; }
