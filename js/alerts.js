/* التنبيهات: نحسب مواعيد الأيام الجاية هني، ونقفل الاسم بمفتاح ما يطلع من الجهاز، ونرسل الوقت والمقفول بس */
import {now, today, dayOf, DAY, epoch, iso, clock, fromIso, span, spanN, cnt, uid, clockP} from './util.js';
import {S, save, kvGet, kvSet, onChange} from './store.js'; import {PUSH_URL, isIOS, installed} from './config.js';
import * as L from './line.js'; import * as P from './pray.js'; import * as X from './exams.js'; import * as H from './habits.js';

/* كل اللي جاي خلال ١٤ يوم: {t وقت حقيقي، b العنوان، x السطر، u الصفحة، g اسم ما يتكرر، a الأزرار (الآيفون ما يبينها)} */
export function plan(n = now(), daysN = 14) {
  const o = [], q = S.set, put = (m, b, x, u, g, a) => { if (m > n && m < n + daysN * DAY) o.push({t: epoch(m), b, x, u, g, ...(a ? {a} : {})}); }, t = dayOf(n), later = ['z', 'بعد ' + span(q.snz)];
  for (const z of S.snz) put(z.m, z.b, z.x, z.u, z.g, z.a);
  if (q.exam) for (const x of S.exams) if (x.date) for (const m of x.at) put(X.alertAt(x, m), 'امتحان ' + x.n, X.whenText(x), '#/exam/' + x.id, 'x' + x.id + m);
  if (q.exam) for (const h of S.hw) if (h.due && !h.done) for (const m of h.at) put(X.alertAt(h, m), h.n, 'التسليم ' + X.whenText(h), '#/subs', 'h' + h.id + m);
  const R = q.plan ? L.tripsIn(t * DAY, (t + daysN) * DAY) : null;
  for (let d = t; d < t + daysN; d++) {
    if (q.pray) for (const p of P.points(d).concat(P.fadila(d))) put(p.s - q.prayB, p.n, `${q.prayB ? 'بعد ' + span(q.prayB) : 'حان وقتها'}، ${clock(p.s)}`, '#/', p.id, [['pray', 'صليت'], later]);
    if (q.plan) for (const e of L.between(d * DAY, (d + 1) * DAY, true)) if ((e.k === 'p' || e.k === 'w') && dayOf(e.s) === d) { const r = R.get(e.id)?.go || 0; put(e.s - r - (r ? q.lead : q.before), L.label(e), r ? `اطلع ${q.lead > 5 ? 'بعد ' + span(q.lead) : 'الحين'}، الطريق ${span(r)}. موعدك ${clock(e.s)}` : `${q.before ? 'بعد ' + span(q.before) + '، ' : ''}الساعة ${clock(e.s)}`, '#/day/' + iso(d), 'e' + e.id, r ? [['go', 'طلعت'], later] : [later]); }
    if (q.bed) { const z = H.bed(d); if (z && !z.late) put(z.at, 'قرب وقت النوم', `نام ${clock(z.sleep)} عشان تنام ${span(q.bedH)}. أول شيك ${L.label(z.f)} ${clock(z.f.s)}`, '#/bed', 'bed' + d, [later]); }
    if (q.night) put(d * DAY + q.nightAt, 'عبّي الوقت المجهول', 'دقيقة وحدة، وتعرف وين راح يومك', '#/fill', 'n' + d);
    if (q.morn) { const A = L.dayList(d).filter(e => !L.auto(e) && e.s > d * DAY + q.mornAt - 30), h = S.hw.filter(z => !z.done && z.due === iso(d)).length; if (A.length || h) put(d * DAY + q.mornAt, 'صباح الخير', [A.length ? `${cnt(A.length, 'موعد واحد', 'موعدين', 'مواعيد', 'موعد')}، أولها ${L.label(A[0])} ${clock(A[0].s)}` : '', h ? cnt(h, 'واجب واحد', 'واجبين', 'واجبات', 'واجب') : ''].filter(Boolean).join('، '), '#/day', 'm' + d); }
  }
  if (S.timer?.end) put(S.timer.end, `خلص وقت ${L.label(S.timer)}`, `صارلك ${spanN(S.timer.end - S.timer.s)}. خلصت ولا تكمل؟`, '#/', 'tend', [['stop', 'خلصت'], ['more', 'زيد ' + span(q.more)]]);
  if (S.timer?.pom) { const {w, r, k, o: o0 = 0} = S.timer.pom; for (let i = 0; i < k - 1; i++) { const a = S.timer.s - o0 + i * (w + r) + w; put(a, `راحة ${span(r)}`, `خلصت الفترة ${i + 1} من ${k}`, '#/', 'pom' + i); put(a + r, `الفترة ${i + 2} من ${k}`, `خلصت الراحة، ارجع لـ${L.label(S.timer)}`, '#/', 'por' + i); } }
  for (const l of H.limits()) { const m = H.limAt(l, n), nm = L.cat(l.c).n, x = `حدك ${span(l.t)} ${l.w ? 'بالأسبوع' : 'باليوم'}`; if (m) { if (q.limB) put(m - q.limB, `باقي ${span(q.limB)} من حد ${nm}`, x, '#/lim', 'lb' + l.c + l.w); put(m, `وصلت حد ${nm}`, x, '#/lim', 'le' + l.c + l.w); } }
  if (S.timer && q.timer) { const lim = L.timerMax(S.timer.c); put(S.timer.s + lim, `للحين ${L.label(S.timer)}؟`, 'المؤقت شغال من ' + spanN(lim), '#/', 'timer'); }
  return o.sort((a, b) => a.t - b.t).slice(0, 200);
}
const b64 = u => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), un64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function key() { let k = await kvGet('key'); if (!k) { k = await crypto.subtle.generateKey({name: 'AES-GCM', length: 256}, false, ['encrypt', 'decrypt']); await kvSet('key', k); } return k; }
export async function lock(o, k) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({name: 'AES-GCM', iv}, k, new TextEncoder().encode(JSON.stringify(o)))), a = new Uint8Array(12 + c.length); a.set(iv); a.set(c, 12); return b64(a); }
/* اللي يطلع من الجهاز: وقت، وكلام مقفول، بس */
export async function sealed(list = plan()) { const k = await key(); return Promise.all(list.map(async a => ({t: a.t, c: await lock(S.set.hide ? {u: a.u, g: a.g} : {b: a.b, x: a.x, u: a.u, g: a.g, a: a.a}, k)}))); }

export const ready = () => !!PUSH_URL;
export const can = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
export const state = () => !ready() ? 'none' : isIOS && !installed() ? 'install' : !can() ? 'no' : S.set.push && Notification.permission === 'granted' && S.dev ? 'on' : Notification.permission === 'denied' ? 'denied' : 'off';
const call = async (m, p, body) => { const r = await fetch(PUSH_URL + p, {method: m, headers: body ? {'content-type': 'application/json'} : {}, body: body && JSON.stringify(body)}); if (!r.ok) throw Error(r.status); return r.json(); };
/* عنوان هالجهاز عند خدمة التنبيه. إذا المفتاح تغير نسوي عنوان يديد */
async function address() {
  const reg = await navigator.serviceWorker.ready, {key: pub} = await call('GET', '/key'); let s = await reg.pushManager.getSubscription(); if (s) { const o = s.options?.applicationServerKey; if (o && b64(new Uint8Array(o)) !== pub) { await s.unsubscribe(); s = null; } }
  s ||= await reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: un64(pub)}); const j = s.toJSON(); return {endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth};
}
/* لازم تنادى من ضغطة، عشان الآيفون يقبل يسأل عن الإذن */
export async function enable() {
  if (await Notification.requestPermission() !== 'granted') return 'denied'; S.dev = {id: S.dev?.id || b64(crypto.getRandomValues(new Uint8Array(18))), sub: await address()}; S.set.push = 1; save(); await send(true); return 'on';
}
/* المتصفح يبدل العنوان بروحه مرات، والقديم ما يوصل عليه شي. فنتأكد منه كل ما ينفتح البرنامج */
export async function renew() { if (state() !== 'on') return; const a = await address(); if (state() !== 'on') return; if (JSON.stringify(a) !== JSON.stringify(S.dev.sub)) { S.dev.sub = a; save(); } await send(true); }
export async function disable() { const d = S.dev; S.set.push = 0; S.dev = null; save(); try { if (d) await call('DELETE', '/d/' + d.id); const s = await (await navigator.serviceWorker.ready).pushManager.getSubscription(); await s?.unsubscribe(); } catch (e) { console.warn('push off', e.message); } }
let last = '', tm = 0;
export async function send(force) { if (state() !== 'on') return; const L_ = plan(), k = JSON.stringify([L_, S.set.hide]); if (k === last && !force) return; await call('PUT', '/d/' + S.dev.id, {sub: S.dev.sub, items: await sealed(L_)}); last = k; }
/* والبرنامج مفتوح: ينبه داخله بعد */
let seen = now(); export function tick(show) { const n = now(); if (n <= seen) return; for (const a of plan(seen, 1)) if (a.t <= epoch(n)) show(a); seen = n; }
export function start() { onChange(() => { clearTimeout(tm); tm = setTimeout(() => send().catch(e => console.warn('push', e.message)), 3000); }); renew().catch(e => { console.warn('push', e.message); send().catch(() => {}); }); }
