/* القطع المشتركة: الشكل، المشهد، البطاقات، الأسئلة، الورقة اللي تطلع من تحت */
import {$, $$, esc, now, pad, dayOf, clock, dayText, clamp} from './util.js';
import {I, micI, C, CD, PL, LOOKS, DUSK, isEmo, toneOf, EMO} from './data.js';
import {S} from './store.js';
import * as P from './pray.js'; import * as L from './line.js'; import {hijri, hijriText, moonPic, moonPct} from './hijri.js';

/* ---------- الشكل ---------- */
export let part = 'duhr', T = LOOKS.a;
export const setPart = () => { const p = P.part(now()), ch = p !== part; part = p; return ch; };
export function theme() {
  setPart(); T = LOOKS[S.look]; const X = S.look === 'a' && part === 'maghrib' ? {...T, ...DUSK} : T, r = document.documentElement, v = X.v;
  for (const k in v) r.style.setProperty('--' + k, v[k]);
  r.style.setProperty('--inner', X.inner); r.style.setProperty('--bar', X.bar); r.style.setProperty('--strip', v.nav.replace(/,[^,]*\)$/, ',1)')); r.style.setProperty('--f', T.f); r.dataset.look = S.look; r.dataset.part = part;
  r.style.setProperty('--field', S.look === 'b' ? 'rgba(255,255,255,.08)' : '#fff'); r.style.setProperty('--sheet', S.look === 'b' ? '#15132B' : S.look === 'c' ? '#FFF7E9' : part === 'maghrib' ? '#FFF6F0' : '#F3F9FD'); r.style.setProperty('--card2', S.look === 'b' ? '#150B33' : '#fff'); r.style.setProperty('--pn', S.look === 'b' ? '#0D0C1C' : S.look === 'c' ? '#F3E9D8' : part === 'maghrib' ? '#FBEFE8' : '#EAF3F9');
  r.style.setProperty('--scr', S.look === 'c' ? 'rgba(30,16,4,.82)' : S.look === 'b' ? 'rgba(5,5,12,.75)' : part === 'maghrib' ? 'rgba(74,16,48,.74)' : 'transparent'); r.style.colorScheme = S.look === 'b' ? 'dark' : 'light'; $('meta[name=theme-color]').content = X.bar;
}
export const solid = () => !!T.solid;
const icOf = k => (L.cat(k) || {}).ic || k;
export const icon = k => k in C && !L.sec(k) ? k : icOf(k);
export const tone = k => { const i = icon(k), t = L.sec(k)?.tn; return isEmo(i) && !(i in EMO) && t in C ? t : toneOf(i); };
export const col = k => { const i = tone(k); return solid() ? C[i] || 'var(--acc)' : CD[i] || 'var(--acc)'; };
/* خلفية الشكل: الإيموجي على لون فاتح عشان يبين */
export const tile = k => !solid() ? `color-mix(in srgb,${col(k)} 24%,transparent)` : isEmo(icon(k)) ? `color-mix(in srgb,${col(k)} 20%,#fff)` : col(k);
export function badge(k, s = 42) {
  const i = icon(k); if (S.look === 'b' && i in PL) return `<span class="bd" style="width:${s}px;height:${s}px;background:url(art/b-k${PL[i]}.webp) center/112%"></span>`;
  return `<span class="bd" style="width:${s}px;height:${s}px;border-radius:${S.look === 'c' ? 8 : s * .32}px;background:${tile(k)}">${I(i, s * (isEmo(i) ? .64 : .56), solid() ? '#fff' : col(k), 2.1)}</span>`;
}

/* ---------- المشهد ---------- */
export const sceneArt = () => S.look === 'b' ? 'b-sky' : S.look + '-' + part;
const still = () => `background-image:url(art/${sceneArt()}.webp)`;
const moon = () => S.look === 'b' ? `<img class="mn" alt="" src="art/b-m${pad(moonPic(dayOf(now())))}.webp">` : '';
export const frame = () => `<div class="fr" style="${still()}">${moon()}</div>`;
let cur = '';
export function scene() {
  const el = $('#scene'), k = sceneArt() + (S.look === 'b' ? hijri(dayOf(now())).d : ''); if (k !== cur) { cur = k; const v = '<video muted playsinline disablepictureinpicture preload="auto" tabindex="-1" aria-hidden="true"></video>'; el.innerHTML = `<div class="fr" style="${still()}">${v}${v}${moon()}</div>`; join($$('video', el)); } motion();
}
/* التكرار: المقطع نفسه دورة كاملة، آخره يركب على أوله. نسختين منه: لما تخلص وحدة تتم واقفة على آخر لقطة لين الثانية تشتغل فعلاً، فما تبين وصلة ولا سواد. مو موجود = الصورة الثابتة تتم */
let live = null;
/* ننطر أول لقطة تنرسم فعلاً. «playing» تجي قبلها أحياناً، وتطلع لمحة سودة */
const drawn = (v, f) => v.requestVideoFrameCallback ? v.requestVideoFrameCallback(f) : setTimeout(f, 120);
function join([a, b]) {
  live = a;
  for (const [v, o] of [[a, b], [b, a]]) {
    v.muted = true;
    v.addEventListener('playing', () => { if (v !== live) return; drawn(v, () => { if (v !== live || !v.isConnected) return; v.style.zIndex = 1; o.style.zIndex = 0; v.classList.add('on'); if (!o.getAttribute('src')) o.src = v.src; else if (o.readyState >= 2) setTimeout(() => o.classList.add('on'), 700); }); });
    v.addEventListener('loadeddata', () => { if (v !== live) setTimeout(() => v.classList.add('on'), 700); });
    v.addEventListener('error', () => { v.hidden = true; });
    v.addEventListener('ended', () => {
      if (v !== live) return; if (o.hidden || o.readyState < 2) { v.currentTime = 0; v.play().catch(() => {}); return; }
      live = o; o.play().then(() => drawn(o, () => { v.currentTime = 0; })).catch(() => { live = v; v.currentTime = 0; v.play().catch(() => {}); });
    });
  }
}
/* المقطع يوقف: الصفحة مخفية، أو طلب تقليل الحركة، أو البطارية ضعيفة، أو مو صفحة اليوم */
let low = false; const calm = matchMedia('(prefers-reduced-motion: reduce)');
export function motion() {
  const V = $$('#scene video'); if (!V.length) return; const v = live = V.includes(live) ? live : V[0], ok = !document.hidden && !calm.matches && !low && !navigator.connection?.saveData && !$('#scene').hidden && $('#voice').hidden;
  if (!ok) { for (const x of V) { x.pause(); if (calm.matches || low) x.classList.remove('on'); } return; } if (!v.getAttribute('src')) v.src = `art/${sceneArt()}.mp4`; const p = v.play(); if (p) p.catch(() => {});
}
calm.addEventListener?.('change', motion); document.addEventListener('visibilitychange', motion);
navigator.getBattery?.().then(b => { const f = () => { low = !b.charging && b.level <= .2; motion(); }; b.addEventListener('levelchange', f); b.addEventListener('chargingchange', f); f(); }).catch(() => {});

/* ---------- قطع ---------- */
export const HC = () => S.look === 'c' ? ['#FFF7E8', '0 1px 8px #2a1400c0,0 0 3px #2a140080'] : S.look === 'b' ? ['#fff', '0 1px 8px #000'] : part === 'duhr' || part === 'asr' ? ['#0A2C47', '0 0 10px #ffffff70'] : part === 'maghrib' ? ['#fff', '0 1px 10px #4a1030b0'] : ['#fff', '0 1px 10px #000a'];
export const hdr = gear => { const n = now(), [c, s] = HC(), d = dayOf(n); return `<div class="hdr" style="color:${c};text-shadow:${s}"><div><b class="d">${dayText(d)}</b><div class="h">${hijriText(d)}</div>${gear && S.look === 'b' ? `<div class="h" style="font-size:15px;opacity:.86">قمر الليلة <span class="num">${moonPct(d)}%</span></div>` : ''}</div><div><b class="num c" id="clk" style="display:block;text-align:left">${clock(n)}</b>${gear ? `<button class="gear" data-go="#/set" aria-label="الإعدادات">${I('gear', 25, c, 2)}</button>` : ''}</div></div>`; };
export const row = (e, b, c, x = '', s = 40) => `<button class="row" ${x}>${badge(e.c, s)}<div class="fx"><div class="t ell" style="font-size:17.5px;line-height:1.3">${esc(L.label(e))}</div><div class="sub ell" style="font-size:15px;line-height:1.3">${esc(b)}</div></div><b class="num" style="font-size:18px">${c}</b></button>`;
export const bar = (p, c = '', h = '') => `<div class="bar" style="${h}"><i style="width:${clamp(p, 0, 100)}%;${c ? 'background:' + c : ''}"></i></div>`;
export const opt = (a, b, on, multi, x = '') => `<button type="button" class="opt${on ? ' on' : ''}${multi ? ' mu' : ''}" ${x} role="${multi ? 'checkbox' : 'radio'}" aria-checked="${!!on}"><span class="k">${on ? I('ok', 15, 'var(--aink)', 3.4) : ''}</span><span class="fx"><b>${esc(a)}</b>${b ? `<span class="sub">${esc(b)}</span>` : ''}</span></button>`;
export const ask = (q, o, two = 1, after = '') => `<div class="card ask"><b>${esc(q)}</b><div class="${two === 3 ? 'g3' : two ? 'g2' : 'g1'}">${o.join('')}</div>${after}</div>`;
export const hint = x => `<button class="hint" data-mic style="width:100%">${micI(20, 'var(--acc)')}<span>${x}</span></button>`;
export const top = (a, b = '', back) => `<div class="top r" style="gap:8px">${back ? `<button data-back aria-label="رجوع" style="width:40px;height:44px;display:grid;place-items:center;margin-inline-start:-12px;flex:none">${I('back', 26, 'currentColor', 2.6)}</button>` : ''}<div class="fx"><b>${esc(a)}</b>${b ? `<div class="sub">${esc(b)}</div>` : ''}</div></div>`;
export const tog = (on, x) => `<button ${x} class="${on ? 'on' : ''}" role="switch" aria-checked="${!!on}" style="padding:8px 0;flex:none"><span class="tog"><i></i></span></button>`;
export const inner = (x = '') => `<div class="inner" style="position:fixed;inset:0;max-width:480px;margin:0 auto">${x}</div>`;
/* مربعين جنب بعض يودون لصفحات: [الصفحة، الأيقونة، الاسم، السطر]. والفردي ياخذ السطر كله */
export const pair = Z => `<div class="g2">${Z.map((z, i) => `<button class="card r" data-go="#/${z[0]}" style="padding:12px 14px;gap:11px${Z.length % 2 && i === Z.length - 1 ? ';grid-column:1/-1' : ''}">${badge(z[1], 38)}<span class="fx"><b style="font-size:17px;display:block">${z[2]}</b><span class="sub num" style="font-size:15px">${z[3]}</span></span></button>`).join('')}</div>`;
export const chipList = (list, on, attr) => `<div class="cx">${list.map(([v, n]) => `<button type="button" class="${v === on ? 'on' : ''}" ${attr}="${esc(v)}">${esc(n)}</button>`).join('')}</div>`;
export const stars = () => S.look === 'b' ? `<i style="background:linear-gradient(rgba(7,7,15,.35),rgba(7,7,15,.6)),url(art/b-sky.webp) 50% 100%/210%"></i>` : '';

/* ---------- الطبقات: الورقة والمايك. زر الرجوع مال التلفون يسكرهم ---------- */
const stack = []; let skip = 0;
/* طبقة تنفتح والرجوع للحين ما خلص (owed): نأجل خطوتها، وإلا الرجوع اللي بعده يطلع من البرنامج */
let owed = 0; const step = () => history.pushState({ov: stack.length}, '');
export const pushLayer = close => { stack.push(close); if (skip) owed++; else step(); };
export const popLayer = () => { if (stack.length) { const f = stack.pop(); if (owed) owed--; else { skip++; history.back(); } f(); } };
export const layers = () => stack.length;
export const dropLayers = () => { owed = 0; while (stack.length) stack.pop()(); };
addEventListener('popstate', () => { if (skip) { skip--; while (!skip && owed) { owed--; step(); } return; } if (stack.length) stack.pop()(); else render(true); });
let shClose = null;
/* ورقة: html ثم f(عنصر، سكّر) تركب الأزرار */
export function sheet(title, html, f, onClose) {
  const el = $('#sheet'), open = !el.hidden; el.innerHTML = `<div class="bx" role="dialog" aria-modal="true" aria-label="${esc(title)}"><h3><span>${esc(title)}</span><button data-x aria-label="سكّر">${I('x', 24, 'currentColor', 2.4)}</button></h3>${html}</div>`; el.hidden = false;
  if (!open) pushLayer(() => { el.hidden = true; el.innerHTML = ''; const c = shClose; shClose = null; c && c(); }); shClose = onClose || null;
  el.onclick = e => { if (e.target === el || e.target.closest('[data-x]')) popLayer(); }; f && f($('.bx', el), popLayer);
}
let tt = 0;
export function toast(msg, act, f, ms = 4500) { const el = $('#toast'); el.innerHTML = `<span>${esc(msg)}</span>${act ? `<button>${esc(act)}</button>` : ''}`; el.hidden = false; clearTimeout(tt); if (act) $('button', el).onclick = () => { el.hidden = true; f(); }; tt = setTimeout(() => { el.hidden = true; }, ms); }

/* ---------- التنقل ---------- */
let render = () => {}; export const onRoute = f => { render = f; };
export function go(h) { const had = stack.length; if (had) { dropLayers(); history.replaceState(null, '', h); render(true); } else if (location.hash === h) render(true); else { history.pushState(null, '', h); render(true); } }
export const refresh = () => render(false);
export const back = () => { if (history.length > 1 && history.state !== 'root') history.back(); else { history.replaceState('root', '', '#/'); render(true); } };
export { I, micI };
