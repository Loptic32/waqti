/* أدوات صغيرة: أيام، ساعات، كلام المدة. الوقت كله «دقيقة على الحايط» من ١٩٧٠، فما يتأثر بمنطقة التلفون. */
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
export const pad = n => String(n).padStart(2, '0');
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
export const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
export const D7 = ['سبت', 'أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة'];
export const MON = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
export const DAY = 1440;

export const wall = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()) / 6e4);
export const now = () => wall(new Date());
export const dayOf = m => Math.floor(m / DAY);
export const today = () => dayOf(now());
export const utc = day => new Date(day * 864e5);
export const iso = day => utc(day).toISOString().slice(0, 10);
export const fromIso = s => { const [y, m, d] = String(s).split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
export const dow = day => (((day + 4) % 7) + 7) % 7;                 // ٠ الأحد
export const weekOf = day => day - (dow(day) + 1) % 7;               // الأسبوع يبدأ السبت
export const ym = day => iso(day).slice(0, 7);
export const monStart = k => fromIso(k + '-01');
export const monNext = (k, n = 1) => { const [y, m] = k.split('-').map(Number), i = y * 12 + m - 1 + n; return Math.floor(i / 12) + '-' + pad(i % 12 + 1); };
export const monLen = k => monStart(monNext(k)) - monStart(k);
/* من وقت الحايط للوقت الحقيقي (حق التنبيهات) */
export const epoch = m => { const d = new Date(m * 6e4); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes()).getTime(); };

export const dm = day => utc(day).getUTCDate() + ' ' + MON[utc(day).getUTCMonth()];
export const dayName = day => DAYS[dow(day)];
export const dayText = day => dayName(day) + ' ' + dm(day);
export const near = (day, t = today()) => day === t ? 'اليوم' : day === t + 1 ? 'باجر' : day === t - 1 ? 'أمس' : dayText(day);
export const clock = m => { const x = ((m % DAY) + DAY) % DAY, h = Math.floor(x / 60); return (h % 12 || 12) + ':' + pad(x % 60); };
export const part = m => { const h = Math.floor((((m % DAY) + DAY) % DAY) / 60); return h < 4 ? 'بالليل' : h < 12 ? 'الصبح' : h < 15 ? 'الظهر' : h < 18 ? 'العصر' : 'بالليل'; };
export const clockP = m => clock(m) + ' ' + part(m);
export const clockAP = m => clock(m) + (((m % DAY) + DAY) % DAY < 720 ? ' ص' : ' م');
export const hm = m => Math.floor(m / 60) + ':' + pad(m % 60);
export const hhmm = m => { const x = ((m % DAY) + DAY) % DAY; return pad(Math.floor(x / 60)) + ':' + pad(x % 60); };
export const toMin = s => { const m = /^(\d{1,2}):(\d{2})/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : null; };

/* عدد مع اسمه: ٣ أيام، يومين، ١٢ يوم */
export const cnt = (n, one, two, few, many = one) => n === 1 ? one : n === 2 ? two : (n >= 3 && n <= 10 ? n + ' ' + few : n + ' ' + many);
export const days = n => cnt(n, 'يوم', 'يومين', 'أيام');
export const hoursT = h => cnt(h, 'ساعة', 'ساعتين', 'ساعات');
export const mins = m => cnt(m, 'دقيقة', 'دقيقتين', 'دقايق');
export const times = n => cnt(n, 'مرة', 'مرتين', 'مرات');
/* مدة بالكلام: ساعة ونص، ساعتين، ٤٥ دقيقة */
export const span = m => { m = Math.round(m); if (m === 30) return 'نص ساعة'; const h = Math.floor(m / 60), r = m % 60; if (!h) return mins(r); return hoursT(h) + (!r ? '' : r === 30 ? ' ونص' : r === 15 ? ' وربع' : ' و' + mins(r)); };
export const spanN = m => { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return !h ? mins(r) : hoursT(h) + (r ? ' و' + mins(r) : ''); };
/* مجموع تقريبي لأقرب نص ساعة: «9 ساعات ونص» */
export const about = m => m < 60 ? spanN(m) : span(Math.round(m / 30) * 30);
export const spanS = m => { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return !h ? mins(r) : !r ? hoursT(h) : h + ' س ' + r + ' د'; };
export const hrs = m => { const v = Math.round(m / 30) / 2; return v % 1 ? v.toFixed(1) : String(v); };
export const kd = f => (f / 1000).toLocaleString('en-US', {minimumFractionDigits: 3, maximumFractionDigits: 3});
export const kdS = f => { const v = f / 1000; return v % 1 ? v.toFixed(3).replace(/0+$/, '') : v.toLocaleString('en-US'); };
export const latin = s => String(s ?? '').replace(/[٠-٩]/g, c => c.charCodeAt(0) - 1632).replace(/[۰-۹]/g, c => c.charCodeAt(0) - 1776).replace(/[٫]/g, '.');
/* 1,250.500 فيها فاصلتين: الأخيرة للفلوس، واللي قبلها للألوف. و3,250 بروحها يعني 3 دنانير و250 فلس. نفسها بـunderstand.js وبـ«مصاريفي» */
const thou = s => s.replace(/[\d.,٫،]+/g, x => /^\d{1,3}([.,٫،]\d{3})+[.,٫،]\d+$/.test(x) ? x.replace(/[.,٫،](?=.*[.,٫،])/g, '') : x);
export const parseKd = s => { const v = parseFloat(thou(latin(s)).replace(/[,،]/g, '.').replace(/[^\d.]/g, '')); return v > 0 && v < 1e6 ? Math.round(v * 1000) : 0; };
export const norm = s => latin(s).replace(/[\u064B-\u0652ـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[،,.؟!:«»"]/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
/* قطع الأوقات: جمع بدون تكرار، والباجي الفاضي */
export const union = L => { const o = []; for (const [a, b] of L.filter(x => x[1] > x[0]).sort((x, y) => x[0] - y[0])) { const l = o[o.length - 1]; if (l && a <= l[1]) l[1] = Math.max(l[1], b); else o.push([a, b]); } return o; };
export const total = L => L.reduce((s, x) => s + x[1] - x[0], 0);
export const minus = ([a, b], U) => { const o = []; let c = a; for (const [x, y] of U) { if (y <= c || x >= b) continue; if (x > c) o.push([c, x]); c = Math.max(c, y); } if (c < b) o.push([c, b]); return o; };
