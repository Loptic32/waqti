/* خط الوقت: السجل + المواعيد + الجدول الأسبوعي + الطريق + الصلاة + الامتحانات، كلهم بشكل واحد {id,s,e,c,n,k}.
   اللي ينحسب بروحه: r طريق، pa وقت الصلاة، pr نقطة على وقت الصلاة نفسه */
import {S, log, addE, delE, setE, save} from './store.js';
import {DAY, dayOf, dow, now, today, union, total, minus, fromIso, toMin, iso} from './util.js';
import {isRamadan} from './hijri.js';
import * as P from './pray.js';

export const sec = id => S.secs.find(x => x.id === id);
const EXTRA = {road: {id: 'road', n: 'طريق', ic: 'road'}, exam: {id: 'exam', n: 'امتحان', ic: 'exam'}, pray: {id: 'pray', n: 'صلاة', ic: 'pray'}, q: {id: 'q', n: 'مجهول', ic: 'q'}, other: {id: 'other', n: 'موعد', ic: 'cal'}};
export const cat = id => sec(id) || EXTRA[id] || {id, n: 'شي ثاني', ic: 'star'};
export const sub = id => S.subs.find(x => x.id === id);
export const label = e => e.n || (e.sub && sub(e.sub) ? (e.k === 'w' && !e.rep ? 'محاضرة ' : cat(e.c).n + ' ') + sub(e.sub).n : cat(e.c).n);
/* اسم القسم إذا الشي له اسم بروحه: «لعب كرة» تحتها «رياضة» */
export const kind = e => { const s = e.n && !auto(e) && sec(e.c); return s && !e.n.includes(s.n.replace(/^ال/, '')) && !/^(w|x):/.test(e.id || '') ? s.n : ''; };
export const auto = e => e.k === 'r' || e.k === 'pr' || e.k === 'pa';
export const roadOf = e => auto(e) ? 0 : e.road ?? (sec(e.c)?.away ? sec(e.c).road || 0 : 0);

/* الجدول الأسبوعي: برمضان نستعمل جدول رمضان إذا موجود */
const ram = day => isRamadan(day) && S.week.some(w => w.ram);
/* العطل (S.off): من يوم لين يوم. المحاضرات ما تطلع فيها ولا تنبه، والمواعيد اللي تتكرر تتم */
export const offOn = day => { const d = iso(day); return S.off.find(o => o.a <= d && d <= o.b); };
export const classes = day => { if (day < S.mat) return []; const r = ram(day), d = dow(day), off = S.off.length && offOn(day); return (off ? [] : S.week).filter(w => !!w.ram === r && w.d === d).map(w => ({id: 'w:' + w.id + ':' + iso(day), s: day * DAY + w.a, e: day * DAY + w.b, c: w.c, sub: w.sub, n: w.n || '', at: w.at || '', road: w.road, back: w.back, k: 'w', fix: 1})).concat(reps(day)).filter(x => !S.skip[x.id]); };
/* المواعيد اللي تتكرر: كل يوم، أو أيام يختارها. تمشي مثل الجدول: تغيير يوم واحد ما يغيّر الباجي. b ممكن تعدي نص الليل */
const reps = day => S.rep.filter(r => r.from <= day && !(r.to < day) && r.days.includes(dow(day))).map(r => ({id: 'r:' + r.id + ':' + iso(day), s: day * DAY + r.a, e: day * DAY + r.b, c: r.c, sub: r.sub, n: r.n || '', road: r.road, back: r.back, k: 'w', rep: r.id, fix: 1}));
export const rep = id => S.rep.find(r => r.id === id);
/* محاضرات الأيام اللي طافت تنكتب بالسجل، عشان تغيير الجدول ما يغيّر الماضي */
export function settle() { const t = today(); if (S.mat >= t) return; const L = []; for (let d = Math.max(S.mat, t - 60); d < t; d++) for (const w of classes(d)) { const r = roadOf(w); if (!log.some(e => e.id === w.id)) L.push({id: w.id, s: w.s, e: w.e, c: w.c, sub: w.sub || undefined, n: w.rep ? w.n : label(w), at: w.at, k: 'l', ...(r ? {road: r} : {}), ...(w.back === 0 ? {back: 0} : {})}); } S.rep = S.rep.filter(r => !(r.to < t)); S.mat = t; for (const k in S.skip) if (k.slice(-10) < iso(t - 1)) delete S.skip[k]; if (L.length) addE(L); save(); }
export const examEv = x => x.time && x.date ? {id: 'x:' + x.id, s: fromIso(x.date) * DAY + toMin(x.time), e: fromIso(x.date) * DAY + toMin(x.time), c: 'exam', n: 'امتحان ' + x.n, k: 'x', ex: x.id} : null;
/* الدراسة بفترات: T.pom = {w دراسة، r راحة، k كم فترة، o دقايق طافت قبل ما يوقف ويكمل}. كله ينحسب من وقت البداية، فما يضيع إذا انسكر البرنامج */
export const pomAll = p => p.k * p.w + (p.k - 1) * p.r;
export function pomAt(T, n = now()) { const {w, r, k, o = 0} = T.pom, el = o + n - T.s, i = Math.min(k - 1, Math.floor(el / (w + r))), q = el - i * (w + r), rest = q >= w && i < k - 1; return {el, i, rest, done: q, left: (rest ? w + r : w) - q}; }
/* الدراسة بروحها والراحة بروحها. [من، لين، راحة] */
export function parts(T, z) {
  if (!T.pom) return [[T.s, z, 0]]; const {w, r, k, o = 0} = T.pom, b = T.s - o, A = []; for (let i = 0; i < k; i++) { const a = b + i * (w + r), last = i === k - 1; A.push([a, last ? Math.max(z, a) : a + w, 0]); if (!last) A.push([a + w, a + w + r, 1]); }
  return A.map(([s, e, x]) => [Math.max(s, T.s), Math.min(e, z), x]).filter(([s, e, x]) => e > s && (!x || sec('rest')));
}
/* المكتوب بس: السجل والجدول والمؤقت */
function raw(a, b) {
  const L = log.filter(e => e.s < b && e.e > a).map(e => ({...e})), n = now();
  for (let d = dayOf(a) - 1; d <= dayOf(b - 1); d++) for (const w of classes(d)) if (w.s < b && w.e > a) L.push(w);
  if (S.timer && S.timer.s < b && n > a) for (const [s, e, x] of parts(S.timer, Math.max(n, S.timer.s))) if (s < b && e > a || !S.timer.pom) L.push({id: 'timer', s, e, k: 't', ...(x ? {c: 'rest', n: ''} : {c: S.timer.c, n: S.timer.n || '', sub: S.timer.sub})});
  return L;
}
/* الطريق روحة وردة لكل موعد برا البيت. ما في ردة إذا قال «أروح مكان ثاني» (back: 0)، أو الموعد اللي عقبه قريب وما يمديه يرجع.
   ومحاضرتين ورا بعض روحة وردة وحدة. يرجع {go, back, from} لكل موعد */
const NEAR = 480;
function trips(W) {
  const F = W.filter(x => x.k !== 't' && roadOf(x)).sort((x, y) => x.s - y.s || x.e - y.e), o = new Map();
  const direct = (p, x) => x.s - p.e < NEAR && (p.back === 0 || x.s - p.e < roadOf(p) + roadOf(x)), same = (p, x) => p.c === x.c && sec(x.c)?.away && (x.c === 'uni' || p.back !== 0);
  F.forEach((x, i) => {
    const p = F.reduce((m, y) => y !== x && y.e <= x.s && (!m || y.e >= m.e) ? y : m, null), n = F.find((y, j) => j !== i && y.s >= x.e), out = F.some((y, j) => j !== i && y.s < x.e && (y.e > x.e || y.e === x.e && j > i)), from = p && direct(p, x) ? p : null;
    o.set(x.id, {x, from, go: from && same(from, x) ? 0 : roadOf(x), back: x.back === 0 || out || n && direct(x, n) ? 0 : roadOf(x)});
  });
  return o;
}
export const tripsIn = (a, b) => trips(raw(a - NEAR, b + NEAR));
function roads(W) {
  const o = []; for (const {x, go, back} of trips(W).values()) {
    const busy = union(W.filter(y => y.id !== x.id && y.s < x.e + back && y.e > x.s - go).map(y => [y.s, y.e])), add = (id, s, e, n) => { if (e - s > 1) o.push({id: id + x.id, s, e, c: 'road', n, k: 'r', of: x.id}); };
    if (go) for (const [s, e] of minus([x.s - go, x.s], busy)) add('r:', s, e, 'الطريق ' + short(x));
    if (back) { const [q] = minus([x.e, x.e + back], busy); if (q && q[0] === x.e) add('b:', q[0], q[1], 'الرجعة من ' + label(x)); }
  }
  return o;
}
/* متى نقول إنه نسى المؤقت: الرقم اللي حطه، وإلا حسب القسم */
const LONG = {sleep: 660, study: 240, work: 600, uni: 420}; export const timerMax = c => S.set.forget || LONG[c] || 180;
/* وقت تقريبي لكل صلاة على وقتها: الصبح 15، والظهرين والعشائين 20، وتتغير من صفحة المواقيت. وإذا كان مشغول، أول ما يفضى قبل لا يطلع وقتها. وإذا كاتب صلاته بنفسه ما نحط شي.
   pw: أي صلاة كتب. إذا كتب العصر بروحها (الفضيلة)، يتم للظهر بروحها قبلها. ونفس الشي العشاء */
const FIRST = [null, 'صلاة الظهر', 'صلاة المغرب'], LATE = [null, 'asr', 'isha'];
export const prayEnd = (d, i) => { const T = P.at(d); return d * DAY + ([T.sunrise, T.sunset, P.midnight(d)][i] ?? [T.subh + 60, T.maghrib, T.maghrib + 300][i]); };
function prays(W, a, b) {
  const o = [], from = S.from || S.since * DAY; let busy;
  for (let d = dayOf(a); d <= dayOf(b - 1); d++) P.points(d).forEach((p, i) => {
    let z = prayEnd(d, i); if (p.s < from) return;
    const mine = W.filter(e => e.c === 'pray' && e.s < z && e.e > p.s - 10), one = mine.length && mine.every(e => LATE[i] && e.pw === LATE[i]); if (mine.length && !one) return; const len = S.set.pl[one ? 3 : i], n = one ? FIRST[i] : p.n; if (one) z = Math.min(...mine.map(e => e.s));
    busy ||= union(W.map(e => [e.s, e.e]).concat(S.exams.map(examEv).filter(Boolean).map(v => [v.s, v.s + 120])));
    const q = minus([p.s, z], busy).find(([s, e]) => e - s >= (s === p.s ? 10 : len)); if (q) o.push({id: 'pa:' + d + ':' + i, s: q[0], e: Math.min(q[1], q[0] + len), c: 'pray', n: (q[0] === p.s ? '' : 'وقت ') + n, pn: n, k: 'pa', of: p.id});
  });
  return o;
}
/* كل شي ياخذ وقت بين a و b. only: المكتوب بس، بدون الطريق والصلاة */
export function between(a, b, only) {
  let L = raw(a, b); if (!only) { const W = raw(a - NEAR, b + NEAR), R = roads(W); L = L.concat(R.concat(prays(W.concat(R), a, b)).filter(e => e.s < b && e.e > a)); }
  return L.sort((x, y) => x.s - y.s || x.e - y.e);
}
const short = x => { const t = label(x); return /^ال/.test(t) ? 'لل' + t.slice(2) : 'لـ ' + t; };
/* مجموع كل قسم بين وقتين، اللي صار بس (لين الحين). own: وقت الصلاة: اللي كتبه هو بس، حق الأهداف */
export function sums(a, b, upto = now()) {
  const end = Math.min(b, upto), G = {}; if (end <= a) return {by: {}, own: {}, all: 0, gone: 0, unk: 0, n: {}};
  const L = between(a, end), U = [], n = {};
  for (const e of L) { const s = Math.max(e.s, a), f = Math.min(e.e, end); if (f <= s) continue; (G[e.k === 'pa' ? 'pa' : e.c] ||= []).push([s, f]); U.push([s, f]); if (!auto(e) && e.s >= a) n[e.c] = (n[e.c] || 0) + 1; }
  const {pa, ...own} = Object.fromEntries(Object.entries(G).map(([k, v]) => [k, total(union(v))])), by = pa ? {...own, pray: (own.pray || 0) + pa} : own, first = Math.max(a, S.from || S.since * DAY), all = total(union(U)), gaps = minus([Math.min(first, end), end], union(U)).filter(([x, y]) => y - x >= 5);
  return {by, own, all, gone: end - a, unk: total(gaps), gaps, n};
}
export const sumOf = (c, a, b) => sums(a, b).own[c] || 0;
/* الفاضي اللي ما ندري وين راح: من خمس دقايق وفوق، ومن أول ما بدا البرنامج */
export const gaps = (a, b) => sums(a, b).gaps || [];
export const startOf = () => log.reduce((m, e) => Math.min(m, e.s), S.since * DAY);

export function current(n = now()) {
  if (S.timer) return {id: 'timer', s: S.timer.s, e: null, c: S.timer.c, n: S.timer.n || '', sub: S.timer.sub, k: 't'};
  const L = between(n, n + 1).filter(e => e.s <= n && e.e > n && e.k !== 'pa'); /* وقت الصلاة تقريبي، ما نقول إنه قاعد يصلي */ return L.sort((x, y) => (x.k === 'r') - (y.k === 'r') || y.s - x.s)[0] || null;
}
export function next(k = 3, n = now(), prayers = true, reach = 2 * DAY) {
  const L = between(n, n + reach).filter(e => e.s > n && e.k !== 'pa'); for (const x of S.exams) { const v = examEv(x); if (v && v.s > n && v.s < n + reach) L.push(v); }
  if (prayers) for (let d = dayOf(n); d <= dayOf(n + reach); d++) L.push(...P.points(d).filter(p => p.s > n), ...P.fadila(d).filter(f => f.s > n && f.of <= n));
  return L.sort((x, y) => x.s - y.s || (x.k === 'pr') - (y.k === 'pr')).slice(0, k);
}
/* أوقات فاضية تكفي len دقيقة: أول كل فراغ، من 7 الصبح لين 11 بالليل. road: الطريق روحة وردة */
export function slots(day, len, {road = 0, k = 3, n = now()} = {}) {
  const a = Math.max(day * DAY + 420, Math.ceil((n + 5) / 15) * 15), z = day * DAY + 1380; if (z <= a) return [];
  const T = between(a, z).filter(e => e.e > e.s), X = S.exams.map(examEv).filter(v => v && dayOf(v.s) === day).map(v => [v.s - 30, v.s + 120]), o = [];
  for (const [s, e] of minus([a, z], union(T.map(x => [x.s, x.e]).concat(X)))) { const q = Math.ceil((s + road) / 5) * 5; if (q + len + road > e) continue; const p = T.filter(x => x.e <= s && s - x.e < 5).pop(), nx = T.find(x => x.s >= e && x.s - e < 5); o.push({s: q, e: q + len, why: p ? 'بعد ' + (p.pn || label(p)) : nx && e - q - len < 60 ? 'قبل ' + (nx.pn || label(nx)) : ''}); }
  return o.slice(0, k);
}
/* كل يوم بترتيبه، مع الصلوات والامتحانات. الصلاة اللي على وقتها سطر واحد: النقطة ومعاها المدة (len) */
export function dayList(day) { const a = day * DAY, B = between(a, a + DAY), at = new Map(B.filter(e => e.k === 'pa').map(e => [e.of, e])), R = P.points(day).map(p => at.get(p.id)?.s === p.s ? {...p, n: at.get(p.id).pn, len: at.get(p.id).e - p.s} : p), one = new Set(R.filter(p => p.len).map(p => p.id)), L = B.filter(e => !one.has(e.of)).concat(R); for (const x of S.exams) { const v = examEv(x); if (v && dayOf(v.s) === day) L.push(v); } return L.sort((x, y) => x.s - y.s || x.e - y.e); }

/* ---------- التداخل ---------- */
export const clash = (s, e, but = []) => between(s, e, true).filter(x => !x.x && x.s < e && x.e > s && !but.includes(x.id) && !(x.id === 'timer'));
/* «بدل»: القديم ينشال، ولو الباجي منه أكثر من نصه يتم الباجي بس */
export function carve(x, s, e) {
  const len = x.e - x.s, left = minus([x.s, x.e], [[s, e]]).filter(([a, b]) => b - a >= 5), keep = total(left) >= len / 2 ? left : [], {id, k, rep: _, ...base} = x;
  if (k === 'w') { S.skip[id] = 1; addE(keep.map(([a, b]) => ({...base, k: 'p', s: a, e: b}))); save(); }
  else { delE(id); addE(keep.map(([a, b]) => ({...base, k, s: a, e: b}))); }
}
/* أقرب مكان فاضي بنفس المدة: قبل أو بعد */
export function freeBefore(s, e) { const d = e - s; let b = e; for (let i = 0; i < 40; i++) { const c = clash(b - d, b); if (!c.length) return [b - d, b]; b = Math.min(...c.map(x => x.s)); } return [s, e]; }
export function freeAfter(s, e) { const d = e - s; let a = s; for (let i = 0; i < 40; i++) { const c = clash(a, a + d); if (!c.length) return [a, a + d]; a = Math.max(...c.map(x => x.e)); } return [s, e]; }
export function drop(x) { if (x.k === 'w') { S.skip[x.id] = 1; save(); } else if (x.id === 'timer') { S.timer = null; save(); } else delE(x.id); }
/* تعديل موعد من الجدول يصير نسخة لهاليوم بس */
export function change(x, ch) { if (x.k === 'w') { S.skip[x.id] = 1; const {id, k, fix, rep: _, ...base} = x; addE({...base, k: 'p', ...ch}); save(); } else setE(x.id, ch); }

/* وقف التكرار من يوم معين. اللي طاف يتم مثل ما هو */
export function stopRep(id, day) { const r = rep(id); if (!r) return; r.to = day - 1; if (r.to < r.from || r.to < today()) S.rep = S.rep.filter(x => x !== r); save(); }
/* أول تعارض بالأيام السبعة الجاية */
export function repClash(r, but = '') { const a = Math.max(today(), r.from); for (let d = a; d < a + 7; d++) if (r.days.includes(dow(d))) { const x = clash(d * DAY + r.a, d * DAY + r.b).find(y => !but || y.rep !== but); if (x) return {x, d}; } return null; }

/* ---------- رتب يومي ----------
   الثابت (محاضرة، امتحان، صلاة) يتم بمكانه. اللي ياي يتأخر بس على قد الحاجة، واللي ما يسع ينتقل لباجر.
   missed: مواعيد طافت وما صارت، يختارها الشخص. */
const home = x => x.back === 0 ? 0 : roadOf(x);
export function rearrange(n = now(), missed = []) {
  const day = dayOf(n), end = (day + 1) * DAY, L = between(n, end, true).filter(x => x.k !== 't'), late = log.filter(x => missed.includes(x.id)).map(x => ({...x}));
  const go = x => x.k === 'p' && !x.fix && x.s > n && !missed.includes(x.id), fixed = L.filter(x => !go(x) && !missed.includes(x.id)), move = late.concat(L.filter(go));
  const block = fixed.map(x => [x.s - roadOf(x), x.e]); P.points(day).forEach((p, i) => block.push([p.s, p.s + S.set.pl[i]])); for (const x of S.exams) { const v = examEv(x); if (v && dayOf(v.s) === day) block.push([v.s - 30, v.s + 120]); }
  /* back: وفيها الردة للبيت، حق المواعيد اللي بالبيت */
  const out = [], far = union(block.filter(b => b[1] > n)), back = union(block.concat(fixed.map(x => [x.s, x.e + home(x)])).filter(b => b[1] > n)); let t = Math.ceil(n / 5) * 5, hm = 0;
  for (const x of move) {
    const len = x.e - x.s, r = roadOf(x), B = r ? far : back; let s = Math.max(t + (r || hm), x.s); for (let i = 0; i < 60; i++) { const h = B.find(b => s - r < b[1] && s + len > b[0]); if (!h) break; s = h[1] + r; }
    if (s + len > end && x.c !== 'sleep' || s >= end) { out.push({x, s: x.s + DAY, e: x.e + DAY, tom: 1}); continue; } out.push({x, s, e: s + len}); t = s + len; hm = home(x);
  }
  return out.filter(o => o.s !== o.x.s);
}
/* مواعيد اليوم اللي طافت أو وقتها الحين، عشان يختار شنو ما صار منها */
export const passed = (n = now()) => log.filter(x => x.k === 'p' && dayOf(x.s) === dayOf(n) && x.s < n && x.c !== 'sleep').sort((a, b) => a.s - b.s);
