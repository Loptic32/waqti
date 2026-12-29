/* التاريخ الهجري: بدايات الأشهر من رزنامة ١٤٤٨ المنشورة، وبعدها حساب الهلال (عمره ٢٧ ساعة وقت الغروب). */
import {fromIso} from './util.js';
export const HM = ['', 'محرم', 'صفر', 'ربيع الأول', 'ربيع الآخر', 'جمادى الأولى', 'جمادى الآخرة', 'رجب', 'شعبان', 'رمضان', 'شوال', 'ذو القعدة', 'ذو الحجة'];
const S48 = ['2026-06-17', '2026-07-16', '2026-08-15', '2026-09-13', '2026-10-13', '2026-11-12', '2026-12-11', '2027-01-10', '2027-02-09', '2027-03-10', '2027-04-09', '2027-05-08'].map(fromIso), I0 = 1448 * 12;
const newMoon = k => { const r = x => x * Math.PI / 180, T = k / 1236.85, M = r(2.5534 + 29.10535670 * k), F = r(201.5643 + 385.81693528 * k), P = r(160.7108 + 390.67050284 * k), O = r(124.7746 - 1.56375588 * k), E = 1 - .002516 * T, s = Math.sin;
  return 2451550.09766 + 29.530588861 * k + .00015437 * T * T - .40720 * s(F) + .17241 * E * s(M) + .01608 * s(2 * F) + .01039 * s(2 * P) + .00739 * E * s(F - M) - .00514 * E * s(F + M) + .00208 * E * E * s(2 * M) - .00111 * s(F - 2 * P) - .00057 * s(F + 2 * P) + .00056 * E * s(2 * F + M) - .00042 * s(3 * F) + .00042 * E * s(M + 2 * P) + .00038 * E * s(M - 2 * P) - .00024 * E * s(2 * F - M) - .00017 * s(O); };
const K0 = Math.round((S48[0] + 2440587.5 - 2451550) / 29.530588861), memo = new Map();
function start(i) {
  const j = i - I0; if (j >= 0 && j < 12) return S48[j]; if (memo.has(i)) return memo.get(i);
  const c = newMoon(K0 + j) - 2440587.5; let e = Math.floor(c); while (e + 15.4 / 24 - c < 27 / 24) e++;
  let n = e + 1; if (j >= 12) n = clampLen(start(i - 1), n); memo.set(i, n); return n;
}
const clampLen = (p, n) => Math.min(p + 30, Math.max(p + 29, n));
export function hijri(day) { let i = I0 + Math.floor((day - S48[0]) / 29.530588861) - 1; while (start(i + 1) <= day) i++; while (start(i) > day) i--; return {y: Math.floor(i / 12), m: i % 12 + 1, d: Math.min(30, day - start(i) + 1)}; }
export const hijriText = day => { const h = hijri(day); return h.d + ' ' + HM[h.m] + ' ' + h.y; };
export const isRamadan = day => hijri(day).m === 9;
/* وين القمر بدورته الليلة (٠ هلال، ١٨٠ بدر)، من حساب الفلك مو من التاريخ الهجري. الساعة ٨ مساءً بالكويت */
export const moonAt = day => { const r = x => x * Math.PI / 180, s = x => Math.sin(r(x)), T = (day + 17 / 24 + 2440587.5 - 2451545) / 36525, D = 297.8501921 + 445267.1114034 * T, M = 357.5291092 + 35999.0502909 * T, P = 134.9633964 + 477198.8675055 * T;
  return (((D + 6.289 * s(P) - 2.1 * s(M) + 1.274 * s(2 * D - P) + .658 * s(2 * D) + .214 * s(2 * P) + .11 * s(D)) % 360) + 360) % 360; };
/* شكثر القمر منور، وأي صورة من الثلاثين */
export const moonPct = day => Math.round((1 - Math.cos(moonAt(day) * Math.PI / 180)) / 2 * 100);
export const moonPic = day => Math.max(1, Math.min(30, Math.round(moonAt(day) / 360 * 29.53 - .3)));
