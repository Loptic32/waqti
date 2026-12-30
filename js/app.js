/* التشغيل والتنقل بين الصفحات */
import {$, esc, now, today, epoch, DAY, iso, weekOf, fromIso, clock, spanN} from './util.js';
import {S, load, save, onChange, full} from './store.js';
import {theme, scene, setPart, onRoute, go, back, refresh, layers, popLayer, toast, I, micI, motion, icon} from './ui.js';
import * as T from './pages/today.js'; import * as W from './pages/week.js'; import * as MO from './pages/month.js'; import * as SU from './pages/subjects.js'; import * as SY from './pages/study.js'; import * as LI from './pages/lists.js'; import * as HA from './pages/habits.js'; import * as E from './pages/exam.js'; import * as G from './pages/goals.js'; import * as ST from './pages/settings.js'; import * as A from './pages/start.js';
import {isIOS, installed} from './config.js'; import * as V from './voice.js'; import * as M from './money.js'; import * as N from './alerts.js'; import * as U from './update.js'; import {openItem, addItem, fillGap} from './forms.js'; import {download} from './backup.js'; import {pomAt, cat, settle, label} from './line.js'; import {addE, snap} from './store.js'; import {sheet} from './ui.js'; import {kd, span} from './util.js';

const page = $('#page');
const R = [[/^#\/?$/, () => T.render(page), 0], [/^#\/day(?:\/(\d{4}-\d\d-\d\d))?$/, m => T.dayPage(page, m[1]), 0], [/^#\/month(?:\/(\d{4}-\d\d))?$/, m => MO.render(page, m[1]), 1], [/^#\/fill$/, () => T.fillPage(page), 0], [/^#\/week(?:\/(\d{4}-\d\d-\d\d))?$/, m => W.render(page, m[1]), 1], [/^#\/subs(?:\/(\w+))?$/, m => SU.render(page, m[1]), 2], [/^#\/syl$/, () => SU.syllabus(page), 2], [/^#\/abs$/, () => SY.absPage(page), 2], [/^#\/gpa(?:\/(\w+))?$/, m => SY.gpaPage(page, m[1]), 2], [/^#\/lists$/, () => LI.listsPage(page), 2], [/^#\/find$/, () => LI.findPage(page), 2], [/^#\/lim$/, () => HA.limPage(page), 2], [/^#\/sleep$/, () => HA.sleepPage(page), 1], [/^#\/first$/, () => HA.firstPage(page), 1], [/^#\/months$/, () => HA.monthsPage(page), 1], [/^#\/year(?:\/(\d{4}))?$/, m => HA.yearPage(page, m[1]), 1], [/^#\/streak$/, () => HA.runPage(page), 3], [/^#\/bed$/, () => HA.bedPage(page), -1], [/^#\/gpa-add$/, () => SY.gradesAdd(page), 2], [/^#\/exam\/(\w+)(?:\/(at|n))?$/, m => E.render(page, m[1], m[2]), 2], [/^#\/hw\/(\w+)\/at$/, m => E.hwAlerts(page, m[1]), 2], [/^#\/goals(?:\/([dmb]))?$/, m => G.render(page, m[1]), 3], [/^#\/goal(?:\/(big|day))?$/, m => G.add(page, m[1]), 3], [/^#\/big\/(\w+)$/, m => G.bigPage(page, m[1]), 3],
  [/^#\/set$/, () => ST.render(page), -1], [/^#\/alerts$/, () => ST.alerts(page), -1], [/^#\/pray$/, () => ST.prayPage(page), -1], [/^#\/secs$/, () => ST.secsPage(page), -1], [/^#\/apps$/, () => ST.apps(page), -1]];
const NAV = [['day', 'اليوم', '#/'], ['cal', 'الأسبوع', '#/week'], 0, ['book', 'موادي', '#/subs'], ['goal', 'أهدافي', '#/goals']];
const nav = on => { $('#nav').innerHTML = NAV.map((x, i) => x ? `<button data-go="${x[2]}" class="${(i > 2 ? i - 1 : i) === on ? 'on' : ''}" ${(i > 2 ? i - 1 : i) === on ? 'aria-current="page"' : ''}>${I(x[0], 24, 'currentColor', (i > 2 ? i - 1 : i) === on ? 2.5 : 1.9)}<span>${x[1]}</span></button>` : `<button class="mic" data-mic aria-label="قول شنو سويت أو صرفت">${micI(30, 'var(--aink)')}</button>`).join(''); };
let shown = '';
function render(fresh) {
  theme(); page.onclick = null; if (!S.ready) { $('#nav').hidden = true; $('#scene').hidden = false; scene(); if (shown !== 'start') page.scrollTop = 0; shown = 'start'; return A.render(page); }
  $('#nav').hidden = false; const h = location.hash || '#/', y = page.scrollTop, r = R.find(x => x[0].test(h)) || R[0], m = r[0].exec(h) || ['']; const ex = /^#\/(?:exam|hw)\/(\w+)(?:\/(at|n))?$/.exec(h);
  V.setCtx(async (t, n) => ex && await V.examCtx(ex[1], ex[2], t, n) || await V.alertsAny(t, n)); nav(r[2]); $('#scene').hidden = r !== R[0]; if (r === R[0]) scene(); r[1](m); if (fresh || shown !== h) { page.scrollTop = 0; if (/^#\/day/.test(h)) T.toNow(page); } else page.scrollTop = y; shown = h; motion(); mini();
}
/* المؤقت يبين بكل الصفحات غير صفحة اليوم، لأنه هناك بالبطاقة */
function mini() {
  const el = $('#mini'), h = !S.timer && S.hold, t = S.timer || h, on = !!t && S.ready && !/^(#\/?)?$/.test(location.hash); el.hidden = !on; if (!on) return; const m = h ? h.d : now() - t.s + (t.d || 0), q = !h && t.pom ? pomAt(t) : null, left = q ? Math.max(0, q.left) : t.end ? t.end - now() : null;
  el.innerHTML = `<button ${h ? 'data-go="#/"' : 'data-act="now"'} class="fx r" style="gap:11px" aria-label="${esc(label(t))}، المؤقت ${h ? 'موقف' : 'شغال'}">${I(icon(t.c), 24, 'currentColor', 2.2)}<span class="fx"><b class="ell">${esc(label(t))}</b>${h ? '<span>موقف</span>' : left === null ? '' : `<span>${q && left ? (q.rest ? 'راحة، ' : `الفترة ${q.i + 1} من ${t.pom.k}، `) : ''}${left > 0 ? 'باقي ' + spanN(left) : 'خلص وقتك'}</span>`}</span><b class="num">${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}</b></button><button class="dn" data-act="${h ? 'resume' : 'stop'}">${h ? 'كمّل' : 'خلصت'}</button>`;
}
onRoute(render);
const ACT = {
  now: () => T.nowSheet(), stop: () => T.stopNow(), swap: () => T.swap(), ring: () => T.ringSheet(), pom: () => T.pomSheet(), hold: () => T.pause(), resume: () => T.resume(), older: () => T.older(), re: () => T.reSheet(), add: b => addItem(b.dataset.day ? +b.dataset.day : undefined), backup: () => download(), masarif: () => ST.openApp('masarif'), dama: () => ST.openApp('dama'),
  morn: () => { S.seen.morn = iso(today()); save(); go('#/day'); }, week: () => { S.seen.week = iso(weekOf(today())); save(); go('#/week/' + iso(weekOf(today()) - 7)); },
  lost: () => { const L = M.lost(); sheet('مصاريف مو موجودة بـ«مصاريفي»', `<p class="sub" style="line-height:1.5;margin-bottom:10px">سجلتها من «وقتي»، والحين مو موجودة. يمكن رجّعت نسخة قديمة هناك. ترجع؟</p>${L.slice(-6).map(i => `<div class="line"><b class="fx">${M.catName(i.c)}</b><span class="sub num">${i.d.slice(8)}/${i.d.slice(5, 7)}</span><b class="num">${kd(i.a)}</b></div>`).join('')}<button class="big" data-q="1" style="margin-top:12px">رجّعها</button><button class="alt" data-q="0" style="margin-top:9px">لا، انسها</button>`, b => b.addEventListener('click', e => { const q = e.target.closest('[data-q]'); if (q) { M.bringBack(q.dataset.q === '1'); popLayer(); refresh(); } })); }};
document.addEventListener('click', e => {
  const q = s => e.target.closest(s); let b;
  if (b = q('[data-mic]')) { e.preventDefault(); return V.open(); }
  if ((b = q('[data-go]')) && !q('#vb')) return go(b.dataset.go); if (q('[data-back]')) return back();
  if (b = q('[data-gap]')) { const [s, f] = b.dataset.gap.split(',').map(Number); return fillGap(s, f); }
  if ((b = q('[data-g][data-c]')) && b.closest('#page')) { const [s, f] = b.dataset.g.split(',').map(Number), u = snap(); addE({s, e: f, c: b.dataset.c, n: '', k: 'l'}); return toast(`${cat(b.dataset.c).n}، ${span(f - s)}`, 'تراجع', u); }
  if (b = q('[data-item]')) return openItem(b.dataset.item, +b.dataset.day); if (b = q('[data-act]')) ACT[b.dataset.act]?.(b);
  if (q('.sc0') || e.target.id === 'vb' || q('.hd')) V.shut();
});
/* الآيفون المثبت: iOS مرات يحسب الشاشة أقصر من صجها (WebKit 313800) ويتم شريط تحت ما نقدر نرسم فيه.
   نحاول نرجعها بعد الكيبورد، وإذا ما رجعت نلوّن الشريط بلون الأزرار اللي تحت عشان يصير منها. وios: الساعة والتاريخ ينزلون عن الضباب اللي فوق */
const root = document.documentElement, short = () => { const g = screen.height - innerHeight, on = innerWidth === screen.width && innerHeight > innerWidth && g > 20 && g < 110; root.classList.toggle('short', on); return on; };
if (isIOS && installed()) {
  root.classList.add('ios'); short(); for (const e of ['resize', 'pageshow', 'orientationchange']) addEventListener(e, () => setTimeout(short, 60)); document.addEventListener('visibilitychange', () => setTimeout(short, 200));
  document.addEventListener('focusout', () => setTimeout(() => { if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) || !short()) return; const a = $('#app'), K = [page, $('#vb'), $('#sheet .bx')].filter(Boolean).map(x => [x, x.scrollTop]); a.style.display = 'none'; void a.offsetHeight; a.style.display = ''; for (const [x, y] of K) x.scrollTop = y; motion(); setTimeout(short, 80); }, 160));
}
/* ارتفاع الكيبورد */
const vv = window.visualViewport, kb = () => { const k = vv ? Math.max(0, innerHeight - vv.height - vv.offsetTop) : 0; document.documentElement.style.setProperty('--kb', (k > 80 ? k : 0) + 'px'); if (scrollY) scrollTo(0, 0); }; vv?.addEventListener('resize', kb); vv?.addEventListener('scroll', kb);
let wide = innerWidth; addEventListener('resize', () => { const w = innerWidth !== wide; wide = innerWidth; if (!$('#voice').hidden || !$('#sheet').hidden) return; if (w) refresh(); else T.fit(); });
/* رجع للبرنامج والوقت خلص وهو برا */
const overdue = () => { const t = S.timer; if (t?.end && t.end <= now() && now() - t.end < 720 && S.seen.tend !== t.s + ':' + t.end && $('#sheet').hidden && $('#voice').hidden) { S.seen.tend = t.s + ':' + t.end; save(); T.endSheet(); } };
/* الصفحات اللي تتحدث بروحها. الباجي ممكن يكون فيه كلام قاعد ينكتب */
const live = () => /^(#\/?|#\/(day|week|month|fill|subs|goals|set|apps|pray).*)?$/.test(location.hash) && $('#sheet').hidden && $('#voice').hidden;

/* كل دقيقة: الساعة، والمشهد، والتنبيه اللي وصل وقته */
let min = 0; function tick() { const n = now(); if (n === min) return; const was = min; min = n; settle(); N.tick(ring); const c = $('#clk'); if (setPart()) { theme(); } if (!was) return; if (!$('#voice').hidden) { const v = $('#voice #clk'); if (v) v.textContent = clock(n); } if (live()) refresh(); else { if (c) c.textContent = clock(n); mini(); } }
/* وقت تنبيه والبرنامج مفتوح. وإذا هو ورا والتلفون سامح، يطلع إشعار صج */
function ring(a) {
  if (document.hidden && N.state() !== 'on' && 'Notification' in window && Notification.permission === 'granted') navigator.serviceWorker?.ready.then(r => r.showNotification(a.b, {body: a.x || '', tag: a.g, icon: 'icons/icon-192.png', dir: 'rtl', lang: 'ar', actions: (a.a || []).map(([action, title]) => ({action, title})), data: a.u})).catch(() => {});
  if (a.g === 'tend' && $('#voice').hidden && $('#sheet').hidden) T.endSheet(); else toast(a.b + (a.x ? '، ' + a.x : ''), '', null, 9000);
}
/* ضغط زر بالإشعار (سامسونج). البرنامج ينفتح ويسويها. g: اسم التنبيه، ومنه نعرف أي موعد أو صلاة */
function tap(k, g) {
  if (!S.ready) return; const t = now(), T_ = S.timer; S.snz = S.snz.filter(z => z.m > t - DAY && z.g !== g); save();
  if (k === 'z') { const a = N.plan(t - DAY, 2).find(x => x.g === g && x.t <= epoch(t)); if (!a) return toast('هالموعد انمسح أو تغير'); S.snz.push({m: t + S.set.snz, b: a.b, x: a.x.replace(/^اطلع بعد [^،]*/, 'اطلع الحين').replace(/^بعد [^،]*، /, ''), u: a.u, g, a: a.a}); save(); return toast(`أذكرك بعد ${span(S.set.snz)}، ${a.b}`); }
  go('#/'); const p = /^p([rf]):\d+:([012])$/.exec(g);
  if (k === 'pray' && p) { V.open(); return V.submit(`صليت ${p[1] === 'f' ? ['', 'العصر', 'العشاء'][p[2]] : ['الصبح', 'الظهرين', 'العشائين'][p[2]]} الحين`); }
  if (k === 'go') { if (T_ && T_.c !== 'road') return T.stopNow(); save(); return toast('تمام، بالسلامة'); }
  if (!T_?.end || T_.end > t) return toast('المؤقت مو واقف على هالوقت'); const u = snap(); if (k === 'stop') { const q = T.stopAt(T_.end); toast('انحفظ ' + span(q), 'تراجع', u); } if (k === 'more') { T_.end = t + S.set.more; save(); toast('أنبهك الساعة ' + clock(T_.end), 'تراجع', u); }
}
(async () => {
  const D = /^#\/do\/(\w+)\/(.+)$/.exec(location.hash); if (D) history.replaceState('root', '', location.pathname + '#/');
  await load(); settle(); const n = M.sync(); if (!location.hash) history.replaceState('root', '', location.pathname + location.search + '#/'); render(true); document.body.dataset.ready = 1;
  if (n) toast(`انتقلت ${n} من مصاريفك لـ«مصاريفي»`); onChange(() => { if (!layers() || !$('#sheet').hidden || !$('#voice').hidden) refresh(); if (full) toast('التلفون مليان، ما قدرت أحفظ. فضّي مساحة.'); });
  setInterval(tick, 5000); min = now(); N.start(); if (D) tap(D[1], decodeURIComponent(D[2])); overdue(); document.addEventListener('visibilitychange', () => { if (!document.hidden) { M.sync(); tick(); U.look(); if (live()) refresh(); overdue(); } });
  addEventListener('storage', e => { if (e.key === M.MKEY && live()) refresh(); });
  /* اختصارات الأيقونة */
  const d = new URLSearchParams(location.search).get('do'); if (d && S.ready) { history.replaceState('root', '', location.pathname + '#/'); if (d === 'mic') V.open(); if (d === 'timer') T.nowSheet(); if (d === 'week') go('#/week'); if (d === 'masarif') ST.openApp('masarif'); }
  if ('serviceWorker' in navigator && location.protocol !== 'file:') { try { const g = await navigator.serviceWorker.register('sw.js'); U.watch(g); await navigator.serviceWorker.ready; g.active?.postMessage('ensure'); navigator.serviceWorker.addEventListener('message', e => { if (typeof e.data === 'string' && e.data.startsWith('#/')) go(e.data); else if (e.data?.do) tap(e.data.do, e.data.g); }); } catch (e) { console.warn('sw', e.message); } }
})();
