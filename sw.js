/* التشغيل بدون إنترنت. مع كل تحديث للملفات يتغير رقم V (tests/files.mjs يتأكد من القائمة).
   الملفات تنحفظ مرتين: Cache وIndexedDB، لأن بعض البرامج الثانية بنفس الموقع تمسح كل الـCache لما تتحدث. */
const V = 'waqti-15';
const CORE = ['./', 'index.html', 'app.css', 'manifest.webmanifest', 'manifest-ios.webmanifest', 'js/boot.js', 'js/app.js', 'js/util.js', 'js/data.js', 'js/hijri.js', 'js/store.js', 'js/pray.js', 'js/money.js', 'js/line.js', 'js/exams.js', 'js/goals.js', 'js/ui.js', 'js/forms.js', 'js/voice.js', 'js/ask.js', 'js/detail.js', 'js/drag.js', 'js/backup.js', 'js/alerts.js', 'js/update.js', 'js/config.js', 'js/pages/today.js', 'js/pages/week.js', 'js/pages/month.js', 'js/pages/subjects.js', 'js/pages/study.js', 'js/pages/lists.js', 'js/habits.js', 'js/pages/habits.js', 'js/pages/exam.js', 'js/pages/goals.js', 'js/pages/settings.js', 'js/pages/start.js', 'understand/hear.js', 'understand/understand.js', 'understand/timelog.js', 'understand/exam.js',
  ...['readex-ar', 'readex-la', 'rubik-ar', 'rubik-la', ...[400, 500, 600, 700].flatMap(w => ['plex-ar-' + w, 'plex-la-' + w])].map(f => `fonts/${f}.woff2`), 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png', 'icons/apple-touch-icon.png'];
const n3 = n => String(n).padStart(3, '0'), n2 = n => String(n).padStart(2, '0'), R = (n, f) => Array.from({length: n}, (_, i) => f(i)), TIMES = ['fajr', 'duhr', 'asr', 'maghrib', 'night'];
const ART = [...TIMES.flatMap(t => ['a-' + t, 'c-' + t]), ...R(11, i => ['a-p', 'c-p', 'c-g'].map(k => k + n3(i * 10))).flat(), 'a-city', 'b-sky', ...R(9, i => 'b-k' + i), ...R(30, i => 'b-m' + n2(i + 1)), ...R(21, i => 'b-p' + n3(i * 5))].map(f => `art/${f}.webp`);
const ALL = [...CORE, ...ART], abs = p => new URL(p, registration.scope).href, KNOWN = new Set(ALL.map(abs));

/* ---------- النسخة الثانية ---------- */
let dbp; const db = () => dbp ||= new Promise((ok, no) => { const r = indexedDB.open('waqti-files', 1); r.onupgradeneeded = () => r.result.createObjectStore('f'); r.onsuccess = () => ok(r.result); r.onerror = () => { dbp = null; no(r.error); }; });
const idb = async (mode, f) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('f', mode), q = f(t.objectStore('f')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }); };
const keep = async (url, res) => { try { const b = await res.arrayBuffer(); await idb('readwrite', s => s.put({v: V, t: res.headers.get('content-type') || '', b}, url)); } catch {} };
const spare = async url => { try { const x = await idb('readonly', s => s.get(url)); return x && new Response(x.b, {headers: {'content-type': x.t}}); } catch { return null; } };
const grab = async (c, p) => { const url = abs(p), r = await fetch(url, {cache: 'no-cache'}); if (!r.ok) throw Error(p + ' ' + r.status); await c.put(url, r.clone()); await keep(url, r); };
/* الأساس لازم يكمل كله. الصور تنزل بعده، وأي صورة ما نزلت تنزل المرة الجاية */
async function fill(list, strict) { const c = await caches.open(V), have = new Set((await c.keys()).map(r => r.url)), L = list.filter(p => !have.has(abs(p))); for (let i = 0; i < L.length; i += 8) { const g = L.slice(i, i + 8).map(p => grab(c, p)); if (strict) await Promise.all(g); else await Promise.allSettled(g); } }

/* اليديد ينزل وينطر لين يضغط «حدّث». أول تثبيت، والنسخ اللي قبل الزر، يشتغل على طول */
const OLD = ['waqti-1', 'waqti-2'];
self.addEventListener('install', e => { e.waitUntil(fill(CORE, true).then(async () => { if (!registration.active || (await caches.keys()).some(k => OLD.includes(k))) await self.skipWaiting(); })); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('waqti-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('message', e => { if (e.data === 'update') return e.waitUntil(self.skipWaiting()); if (e.data === 'ensure') e.waitUntil(clients.claim().then(() => fill(ALL, false)).catch(() => {})); });

/* المقاطع اختيارية: تنحفظ أول ما تشتغل، والآيفون يطلبها قطع قطع (206) */
async function video(q) {
  const url = q.url.split('?')[0], c = await caches.open(V); let r = await c.match(url); if (!r) { try { r = await fetch(url); } catch { return new Response(null, {status: 404}); } if (!r.ok) return r; await c.put(url, r.clone()); }
  const g = /^bytes=(\d*)-(\d*)$/.exec(q.headers.get('range') || ''); if (!g) return r; const b = await r.arrayBuffer(), n = b.byteLength, s = g[1] ? +g[1] : n - +g[2], e = g[1] && g[2] ? Math.min(+g[2], n - 1) : n - 1; if (s > e || s >= n) return new Response(null, {status: 416, headers: {'content-range': `bytes */${n}`}});
  return new Response(b.slice(s, e + 1), {status: 206, headers: {'content-type': 'video/mp4', 'content-range': `bytes ${s}-${e}/${n}`, 'content-length': String(e - s + 1), 'accept-ranges': 'bytes'}});
}
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url); if (q.method !== 'GET' || u.origin !== location.origin || !u.href.startsWith(registration.scope)) return; if (u.pathname.endsWith('.mp4')) return e.respondWith(video(q));
  const url = q.mode === 'navigate' ? abs('./') : u.origin + u.pathname; e.respondWith((async () => { const c = await caches.open(V), h = await c.match(url); if (h) return h; try { const r = await fetch(q.mode === 'navigate' ? url : q); if (r.ok && KNOWN.has(url)) { const a = r.clone(), b = r.clone(); e.waitUntil(c.put(url, a).then(() => keep(url, b))); } return r; } catch (x) { return await spare(url) || (q.mode === 'navigate' && await spare(abs('index.html'))) || Response.error(); } })());
});

/* ---------- التنبيهات: الكلام يوصل مقفول، ومفتاحه ما طلع من هالجهاز ---------- */
const key = () => new Promise(ok => { const r = indexedDB.open('waqti', 1); r.onupgradeneeded = () => { r.transaction.abort(); }; r.onsuccess = () => { try { const q = r.result.transaction('kv').objectStore('kv').get('key'); q.onsuccess = () => { r.result.close(); ok(q.result); }; q.onerror = () => ok(null); } catch { r.result.close(); ok(null); } }; r.onerror = () => ok(null); });
const raw = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function open_(d) { try { const a = raw(d.json().c), k = await key(); return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name: 'AES-GCM', iv: a.slice(0, 12)}, k, a.slice(12)))); } catch { return {}; } }
self.addEventListener('push', e => { e.waitUntil((async () => { const m = e.data ? await open_(e.data) : {}; await registration.showNotification(m.b || 'عندك موعد', {body: m.b ? m.x || '' : 'افتح «وقتي»', tag: m.g || 'waqti', icon: abs('icons/icon-192.png'), dir: 'rtl', lang: 'ar', actions: Array.isArray(m.a) ? m.a.map(([action, title]) => ({action, title})) : [], data: typeof m.u === 'string' && m.u.startsWith('#/') ? m.u : '#/'}); })()); });
self.addEventListener('notificationclick', e => { e.notification.close(); const u = e.notification.data || '#/', k = e.action, g = e.notification.tag; e.waitUntil(clients.matchAll({type: 'window', includeUncontrolled: true}).then(async L => { const w = L.find(x => x.url.startsWith(registration.scope)); if (w) { await w.focus(); w.postMessage(k ? {do: k, g} : u); } else await clients.openWindow(abs('./') + (k ? `#/do/${k}/${encodeURIComponent(g)}` : u)); })); });
