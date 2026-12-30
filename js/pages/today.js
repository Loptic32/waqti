/* صفحة اليوم: خط اليوم من فوق لتحت، والخط الأحمر هو الحين. ومعاها المؤقت، ويومي كله، وعبّي المجهول */
import {$, $$, esc, now, today, dayOf, DAY, clock, clockP, span, spanN, spanS, kd, iso, fromIso, near, dayText, dm, ym, MON, hhmm, toMin, cnt, times, clamp, mins, union, minus, latin} from '../util.js';
import {S, save, snap, log, addE} from '../store.js';
import * as L from '../line.js'; import * as P from '../pray.js'; import * as M from '../money.js'; import * as G from '../goals.js'; import * as N from '../alerts.js';
import {I, badge, row, bar, hdr, hint, icon, col, sheet, toast, go, refresh, popLayer, opt, top, inner, stars} from '../ui.js';
import {editItem, secChips, numSheet} from '../forms.js'; import {download} from '../backup.js'; import {sortable} from '../drag.js'; import {order} from './settings.js';

const src = 'تقويم الصائغ';
export const info = e => e.k === 'pr' ? e.f ? e.f.n + ' ' + clock(e.f.s) : src : e.k === 'x' ? 'امتحان' : e.at && e.k === 'w' ? e.at : (L.kind(e) ? L.kind(e) + '، ' : '') + span(e.e - e.s);
/* بدون ملف ما نعرض ولا وقت، نقول له يحمله */
const prayCard = () => { const st = P.state(today()); return st === 'ok' || st === 'gap' ? '' : `<button class="card r" data-go="#/pray" style="padding:9px 13px;gap:11px;border-radius:18px">${badge('pray', 38)}<div class="fx"><b style="font-size:16.5px">${st === 'none' ? 'حمّل ملف المواقيت' : 'ملف المواقيت خلص، حمّل اليديد'}</b><div class="sub" style="font-size:14.5px">عشان تطلع لك مواقيت الصلاة</div></div>${I('left', 20, 'var(--sub)', 2.4)}</button>`; };
const tiles = () => {
  const d = iso(today()), un = L.sums(today() * DAY, now()).unk, dm_ = M.dama(d), F = L.sec('fun'), Z = [['money', kd(M.spent(d, d)), 'مصاريف اليوم', 'data-act="masarif"']];
  if (dm_ !== null) Z.push(['dama', mins(dm_), 'داما', 'data-act="dama"']); else if (F) Z.push(['dama', spanS(L.sumOf('fun', today() * DAY, now())), F.n, 'data-go="#/week"']);
  Z.push(['q', un ? spanS(un) : 'ولا دقيقة', un ? 'عبّي المجهول' : 'مجهول', 'data-go="#/fill"']);
  return `<div class="tiles">${Z.map(z => `<button class="card" ${z[3]}><div class="r" style="gap:6px">${I(z[0], 19, col(z[0]), 2.2)}<b class="num ell">${z[1]}</b></div><div class="sub ell">${esc(z[2])}</div></button>`).join('')}</div>`;
};

/* ---------- بطاقة الحين ---------- */
const hm = m => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
/* وقت المؤقت المحدد: كم باقي، أو من متى خلص */
export const leftOf = t => t.end - now();
/* الدراسة بفترات: الثواني من الساعة نفسها، لأن المؤقت يبدي على دقيقة */
const pomLeft = () => { const s = L.pomAt(S.timer).left * 60 - new Date().getSeconds(); return s > 0 ? Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : '0:00'; };
setInterval(() => { const e = $('#pm'); if (e && S.timer?.pom) e.textContent = pomLeft(); }, 1000);
const pomCard = T => { const p = T.pom, q = L.pomAt(T), last = q.i === p.k - 1, W = i => i < q.i || i === q.i && q.rest ? 100 : i > q.i ? 0 : Math.min(100, q.done / p.w * 100); return `<div class="card nowc"><button class="r" style="gap:13px;width:100%" data-act="now" aria-label="${esc(L.label(T))}، تفاصيل">${badge(q.rest && L.sec('rest') ? 'rest' : T.c, 54)}<div class="fx"><b class="ell" style="font-size:22px;display:block;line-height:1.3">${q.rest ? 'راحة' : esc(L.label(T))}</b><div class="sub ell" style="font-size:15.5px">${q.rest ? `بعدها الفترة ${q.i + 2} من ${p.k}` : q.left <= 0 ? 'خلصت فتراتك' : `الفترة ${q.i + 1} من ${p.k}${last ? '، الأخيرة' : '، بعدها راحة'}`}</div></div><div style="text-align:center"><b class="num" id="pm" style="font-size:29px;line-height:1.05;display:block;color:var(--acc)">${pomLeft()}</b><span class="sub" style="font-size:14px">باقي</span></div></button>
  <div style="display:flex;gap:${p.k > 12 ? 2 : 7}px;margin-top:13px" aria-hidden="true">${Array.from({length: p.k}, (_, i) => `<div style="flex:1;height:10px;border-radius:5px;background:var(--trk);overflow:hidden"><i style="display:block;height:100%;width:${W(i)}%;background:var(--acc)"></i></div>`).join('')}</div><div class="act2"><button class="p" data-act="stop">خلصت</button><button data-act="hold">وقّف شوي</button><button data-act="pom">غيّر</button></div></div>`; };
/* المؤقت موقف: الوقت ما يزيد لين يضغط «كمّل» */
const holdCard = h => `<div class="card nowc off"><div class="r" style="gap:13px">${badge(h.c, 54)}<div class="fx"><b class="ell" style="font-size:22px;display:block;line-height:1.3">${esc(L.label(h))}</b><div class="sub ell" style="font-size:15.5px">${now() - h.p < 1 ? 'وقف توه' : 'موقف من ' + spanN(now() - h.p)}</div></div><div style="text-align:center"><b class="num" style="font-size:29px;line-height:1.05;display:block;color:var(--sub)">${hm(h.d)}</b><span class="sub" style="font-size:14px">صارلك</span></div></div><div class="act2"><button class="p" data-act="resume">كمّل</button><button data-act="stop">خلصت</button><button data-act="swap">بدّل</button></div></div>`;
const nowCard = e => {
  if (!e && S.hold) return holdCard(S.hold);
  if (S.timer?.pom) return pomCard(S.timer); if (!e) return `<div class="nowc one"><button data-act="now">${I('clock', 24, 'currentColor', 2.3)}<span>شنو تسوي الحين؟</span></button></div>`;
  const t = e.k === 't', n = now(), T = S.timer, L_ = t && T.end ? leftOf(T) : null, over = L_ !== null && L_ <= 0, sub = t ? `من ${clock(e.s)}، وللحين مكمل` : `لين ${clock(e.e)}، باقي ${e.e - n < 60 ? e.e - n + ' د' : spanS(e.e - n)}`;
  return `<div class="card nowc"><button class="r" style="gap:13px;width:100%" data-act="now" aria-label="${esc(L.label(e))}، تفاصيل">${badge(e.c, 54)}<div class="fx"><b class="ell" style="font-size:22px;display:block;line-height:1.3">${esc(L.label(e))}</b><div class="sub ell" style="font-size:15.5px">${sub}</div></div><div style="text-align:center"><b class="num" style="font-size:29px;line-height:1.05;display:block;color:var(--acc)">${hm(n - e.s + (t && T.d || 0))}</b><span class="sub" style="font-size:14px">صارلك</span></div></button>
  ${L_ !== null ? `<div style="margin-top:11px">${bar((n - T.s) / (T.end - T.s) * 100, over ? '#C8322A' : '')}<div class="r sb ${over ? 'bad' : 'sub'}" style="font-size:15px;font-weight:600;margin-top:5px"><span>${over ? 'خلص وقتك' + (L_ ? ' من ' + spanN(-L_) : '') : 'باقي ' + spanN(L_)}</span><span class="num">${clock(T.end)}</span></div></div>` : ''}
  <div class="act2${t ? ' w' : ''}">${L.auto(e) ? '<button class="p" data-act="now">أسوي شي ثاني</button>' : `<button class="p" data-act="stop">${t ? 'خلصت' : 'خلصت بدري'}</button>${t ? `<button data-act="hold" class="r" style="justify-content:center;gap:6px">${I('hold', 20, 'currentColor', 3.4)}وقّف شوي</button>` : ''}<button data-act="swap">بدّل</button>`}${t ? `<button data-act="ring" class="r" style="justify-content:center;gap:6px">${I('bell', 20, 'currentColor', 2.2)}${T.end ? 'غيّر' : 'نبهني'}</button>` : ''}</div></div>`;
};
/* أهداف اليوم: حلقة صغيرة وسطر لكل هدف. يمين زر «شنو تسوي الحين؟»، وتحت المؤقت إذا شغال */
const rings = () => { const A = G.daily(); if (!A.length) return ''; const r = 14, C = 2 * Math.PI * r, one = g => { const v = G.dayVal(g), q = Math.min(1, v / g.t), c = col(g.c); return `<span class="rg"><span style="position:relative;width:36px;height:36px;flex:none"><svg width="36" height="36" viewBox="0 0 36 36" style="transform:rotate(-90deg)"><circle cx="18" cy="18" r="${r}" fill="none" stroke="var(--trk)" stroke-width="4.5"/>${q ? `<circle cx="18" cy="18" r="${r}" fill="none" stroke="${c}" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="${q * C} ${C}"/>` : ''}</svg><span class="bd" style="position:absolute;inset:0">${q >= 1 ? I('ok', 15, c, 3.4) : I(icon(g.c), 14, c, 2.4)}</span></span><span class="fx"><b class="ell">${esc(G.dayName(g))}</b><span class="sub num ell">${v} من ${g.t} د</span></span></span>`; }; return `<button class="card rngs" data-go="#/goals/d" aria-label="أهداف اليوم"><span class="sub">أهداف اليوم</span>${A.map(one).join('')}</button>`; };

/* ---------- خط اليوم ---------- */
const mid = d => { const m = P.midnight(d); return m === null ? [] : [{k: 'pr', id: 'mid' + d, n: 'نص الليل', s: d * DAY + m, e: d * DAY + m, c: 'pray'}]; };
const byTime = (x, y) => x.s - y.s || (x.k === 'pr') - (y.k === 'pr') || x.e - y.e;
const block = (e, d, n) => {
  const h = `<span class="h num">${clock(e.s)}</span>`, on = e.k !== 'pr' && e.k !== 'pa' && e.s <= n && e.e > n;
  if (e.k === 'gap') return `<button class="it" data-gap="${e.s},${e.e}">${h}<span class="un"><span>${spanN(e.e - e.s)} مجهولة</span><span class="go">عبّيها</span></span></button>`;
  if (e.k === 'pr') return `<button class="it" data-go="#/pray">${h}<span class="pp">${I('pray', 19, 'currentColor', 2.2)}<span>${e.n}${e.len ? `، ${e.len} دقيقة` : ''}</span></span></button>`;
  const at = e.k === 'pa' ? 'data-go="#/pray"' : e.k === 'x' ? `data-go="#/exam/${e.ex}"` : e.k === 't' ? 'data-act="now"' : `data-item="${esc(e.k === 'r' ? e.of : e.id)}" data-day="${dayOf(e.s)}"`;
  return `<button class="it" ${at}>${h}<span class="bk${on ? ' on' : e.k !== 'x' && e.e <= n ? ' old' : ''}" style="--bc:${col(e.c)};min-height:${Math.round(clamp((e.e - e.s) * .5, 50, 76))}px">${I(icon(e.c), 23, col(e.c), 2.2)}<span class="fx"><b class="ell">${esc(L.label(e))}</b><span class="sub ell">${esc(info(e))}${e.k === 'w' && e.at ? '، ' + span(e.e - e.s) : ''}</span></span>${on ? '<span class="tg">الحين</span>' : e.rep ? I('re', 17, 'var(--sub)', 2.2) : ''}</span></button>`;
};
/* الرئيسية: سطر لكل شي. الطريق ينكتب داخل موعده، والقاعة تحته */
const line1 = (e, n, tr) => {
  const h = `<span class="h num">${clock(e.s)}</span>`, on = e.k !== 'pr' && e.k !== 'pa' && e.s <= n && e.e > n;
  if (e.k === 'gap') return `<button class="r1 gp" data-gap="${e.s},${e.e}">${h}<span class="m"><span class="ell">${spanN(e.e - e.s)} مجهولة</span></span><span class="e go">عبّيها</span></button>`;
  if (e.k === 'pr') return `<button class="r1 pr" data-go="#/pray">${h}<span class="m">${I('pray', 17, 'currentColor', 2.2)}<span class="ell">${e.n}</span></span><span class="e">${e.f && e.s > n ? `الفضيلة <span class="num">${clock(e.f.s)}</span>` : ''}</span></button>`;
  const at = e.k === 'x' ? `data-go="#/exam/${e.ex}"` : `data-item="${esc(e.id)}" data-day="${dayOf(e.s)}"`, go_ = tr.get(e.id)?.go, out = go_ && e.s - go_ > n;
  return `<button class="r1${on ? ' on' : e.e <= n ? ' old' : ''}" ${at} style="--bc:${col(e.c)}">${h}<span class="m"><i></i>${I(icon(e.c), 21, col(e.c), 2.2)}<b>${esc(L.label(e))}</b></span><span class="e">${on ? '<span class="tg">الحين</span>' : e.k === 'x' ? 'امتحان' : out ? `اطلع <span class="num">${clock(e.s - go_)}</span>` : span(e.e - e.s)}${e.at ? `<small class="ell"><bdi>${esc(e.at)}</bdi></small>` : ''}</span></button>`;
};
const nowLine = n => `<div class="nl" id="nl"><b class="num">${clock(n)}</b>الحين</div>`;
/* short: صفحة اليوم، سطر لكل شي. توري آخر شي طاف بس (2: كلهم)، والباجي وراه زر. وإذا اليوم قرب يخلص توري أول باجر */
export function tline(d, {short = 0, timer = 1} = {}) {
  const t = today(), n = now(), a = d * DAY, z = a + DAY, gaps = d <= t ? L.gaps(a, Math.min(z, n)).filter(g => g[1] - g[0] >= (short ? 15 : 5)).map(([s, e]) => ({k: 'gap', s, e})) : [];
  let X = L.dayList(d).concat(gaps, P.fadila(d), mid(d)).filter(e => timer || e.k !== 't').sort(byTime), o = ''; const all = X.length;
  if (short) return lines(X, d, n, z, short);
  let put = d !== t; for (const e of X) { if (!put && e.s > n) { put = true; o += nowLine(n); } o += block(e, d, n); } if (!put) o += nowLine(n);
  return all ? `<div class="tl">${o}</div>` : '';
}
function lines(X, d, n, z, short) {
  const real = e => e.k !== 'pr', card = r => r ? `<div class="card lst">${r}</div>` : '', now_ = `<div class="nw" id="nl" role="separator" aria-label="الحين ${clock(n)}"></div>`; let o = '', put = false, past = 0;
  X = X.filter(e => e.k !== 'r' && e.k !== 'pa' && !(String(e.id).startsWith('pf:') && !(e.s > n && e.of <= n))); /* الفضيلة مكتوبة عند صلاتها، وتطلع بروحها إذا الصلاة طافت */ if (X.some(e => String(e.id).startsWith('pr:') && e.s > n)) X = X.filter(e => !String(e.id).startsWith('mid')); /* نص الليل يطلع عقب المغرب */
  { const P_ = X.filter(e => (real(e) ? e.e : e.s) <= n), keep = P_.filter(real).pop(), cut = P_.filter(e => !keep || e.s < keep.s), Z = new Set(cut), c = cut.filter(real).length; if (short < 2) X = X.filter(e => !Z.has(e)); past = c; }
  const tr = L.tripsIn(d * DAY, z); for (const e of X) { if (!put && e.s > n) { put = true; o += now_; } o += line1(e, n, tr); } if (X.length && !put) o += now_;
  const left = X.filter(e => e.s > n && real(e)).length, w = left < 2 ? L.dayList(d + 1).filter((e, i, A) => e.s >= z && e.k !== 'r' && e.k !== 'pa' && (real(e) || e === A.find(q => !real(q)))).slice(0, 3) : [], tw = L.tripsIn(z, z + DAY);
  return `<div class="sec"><span class="r" style="gap:10px"><b>يومك</b>${past ? `<button data-act="older" class="r old1" aria-expanded="${short > 1}" aria-label="${short > 1 ? 'صكّر اللي قبل' : cnt(past, 'شي واحد', 'شيين', 'أشياء', 'شي') + ' قبل'}">${I('up', 16, 'currentColor', 2.6)}${short > 1 ? 'صكّر' : past + ' قبل'}</button>` : ''}</span><span class="r" style="gap:16px"><button data-act="re">رتبه</button><button data-act="add">+ موعد</button></span></div><div class="tl">${card(o)}</div>${left ? '' : `<button class="card" data-act="add" style="padding:12px 15px;margin-top:8px"><b style="font-size:17px;display:block">ما عندك شي جاي اليوم</b><span class="sub" style="font-size:15px">اضغط وضيف، أو قول: باجر بدرس من خمس لين سبع</span></button>`}${w.length ? `<div class="sec tm"><b>باجر</b><button data-go="#/day/${iso(d + 1)}">باجر كله</button></div>${card(w.map(e => line1(e, n, tw)).join(''))}` : ''}`;
}

/* بطاقات صغيرة فوق: النسخة، ملخص الصبح، المؤقت المنسي، المجهول بالليل */
let doneMsg = 0; export const backupDone = () => { doneMsg = Date.now(); refresh(); setTimeout(refresh, 6100); };
export const needBackup = () => !!S.set.remind && ym(today()) > ym(S.bk ? fromIso(S.bk) : S.since) && (log.length || S.exams.length || S.goals.length);
function banners() {
  const o = [], n = now(), t = today(), m = n - t * DAY, k = iso(t), B = (ic, a, b, x, btn, bg = 'var(--acc)') => `<div class="card ban"><span class="bd" style="width:42px;height:42px;border-radius:13px;background:${bg}">${I(ic, 24, bg === 'var(--acc)' ? 'var(--aink)' : '#fff', 2.3)}</span><div class="fx"><b style="font-size:16.5px">${esc(a)}</b><div class="sub" style="font-size:14.5px">${esc(b)}</div></div><button class="pill" ${x}>${btn}</button></div>`;
  if (Date.now() - doneMsg < 6000) o.push(`<div class="card ban" style="padding:12px 14px;gap:12px;background:#0E7A55;color:#fff;border-color:#0E7A55">${I('ok', 28, '#fff', 3)}<div class="fx"><b style="font-size:17px">نزلت نسخة ${MON[+k.slice(5, 7) - 1]}</b><div style="font-size:15px">تحصلها بملفات تلفونك، بالتنزيلات</div></div></div>`);
  else if (needBackup()) o.push(B('down', 'شهر يديد، نزّل نسختك', S.bk ? 'آخر نسخة ' + dm(fromIso(S.bk)) : 'للحين ما نزّلت ولا نسخة', 'data-act="backup"', 'نزّل'));
  if (S.timer && !(S.timer.end > n) && n - S.timer.s >= L.timerMax(S.timer.c) && S.seen.timer !== S.timer.s + ':' + Math.floor((n - S.timer.s) / 60)) o.push(B('clock', `للحين ${L.label(S.timer)}؟`, 'المؤقت شغال من ' + spanN(n - S.timer.s), 'data-act="now"', 'جاوب'));
  if (M.lost().length) o.push(B('money', 'مصاريف مو موجودة', `${M.lost().length} سجلتها من هني وراحت من «مصاريفي»`, 'data-act="lost"', 'شوف', '#17805A'));
  if (S.set.morn && m >= 240 && m < 720 && S.seen.morn !== k) { const T = L.dayList(t).filter(e => !L.auto(e) && e.s > n), h = S.hw.filter(x => !x.done && x.due === k).length; o.push(B('day', 'صباح الخير', T.length ? `${cnt(T.length, 'موعد واحد', 'موعدين', 'مواعيد', 'موعد')}، أولها ${L.label(T[0])} ${clock(T[0].s)}` : h ? cnt(h, 'واجب واحد', 'واجبين', 'واجبات', 'واجب') + ' اليوم' : 'يومك فاضي للحين', 'data-act="morn"', 'يومي')); }
  if (S.set.night && m >= S.set.nightAt && S.seen.night !== k && L.sums(t * DAY, n).unk >= 15) o.push(B('q', 'عبّي الوقت المجهول', spanN(L.sums(t * DAY, n).unk) + ' ما ندري وين راحت', 'data-go="#/fill"', 'عبّي'));
  if (S.seen.week !== iso(L_week()) && L_week() * DAY > L.startOf() && log.length) o.push(B('cal', 'ملخص أسبوعك جاهز', 'شوف وين راح وقتك', 'data-act="week"', 'شوف'));
  return o.slice(0, 2);
}
const L_week = () => today() - (((today() + 4) % 7 + 1) % 7);

let old = 0; export const older = () => { old = old === today() ? 0 : today(); refresh(); };
export function render(el) {
  const e = L.current(), full = old === today();
  el.innerHTML = `<div id="sky">${hdr(1)}</div><div class="pn" id="td">${banners().join('')}${e || S.hold ? nowCard(e) + rings() : `<div class="duo">${rings()}${nowCard(e)}</div>`}${prayCard()}<div>${tline(today(), {short: full ? 2 : 1, timer: 0})}</div>${tiles()}</div>`; fit();
}
/* المشهد فوق بارتفاع ثابت، واللوحة تحته. المشهد ينرفع شوي عشان يبين وسطه */
export function fit() {
  const el = $('#page'), sky = $('#sky', el); if (!sky) return; const vh = el.clientHeight, fh = Math.max(vh, el.clientWidth * 892 / 412), h = Math.max($('.hdr', sky).offsetHeight + 46, Math.round(vh * .2)), r = document.documentElement.style;
  sky.style.height = h + 'px'; r.setProperty('--sk', h + 'px'); r.setProperty('--up', {a: .15, b: 0, c: .19}[S.look] * fh + 'px');
}

/* ---------- المؤقت ---------- */
const NO = 'المؤقت للحين ما اشتغل';
/* يشغل المؤقت من وقت معين. إذا مكتوب شي بهالوقت يسأل، ما يبدل بروحه */
export function begin(c, s, {sub, n = '', end, pom, undo = snap()} = {}) {
  if (pom) end = s + L.pomAll(pom) - (pom.o || 0); const t0 = now(), go_ = () => { if (S.timer) stopAt(Math.min(Math.max(s, S.timer.s), t0)); S.hold = null; S.timer = {c, n, sub: sub || undefined, s, ...(end > t0 ? {end} : {}), ...(pom ? {pom} : {})}; save(); popLayer(); toast(`${L.label(S.timer)}، ${s >= t0 ? 'بديت ' + clock(s) : 'صارلك ' + spanN(t0 - s)}`, 'تراجع', undo); };
  const X = s < t0 ? L.clash(s, t0) : []; if (!X.length) return go_(); const last = Math.max(...X.map(x => x.e)), after = last < t0 - 1;
  sheet('مكتوب عندك شي بهالوقت', `<p style="font-size:18px;font-weight:600;line-height:1.5;margin:4px 0 12px">${X.slice(0, 3).map(x => `${esc(L.label(x))} من <span class="num">${clock(x.s)}</span> لين <span class="num">${clock(x.e)}</span>`).join('، و')}.</p><div class="g1"><button class="big" data-v="1">بدله بـ«${esc(L.cat(c).n)}»</button>${after ? `<button class="alt" data-v="2">ابدا بعده، من <span class="num">${clock(last)}</span></button>` : ''}</div>`, b => b.onclick = e => { const v = e.target.closest('[data-v]')?.dataset.v; if (v === '1') { X.forEach(x => L.carve(x, s, t0)); go_(); } if (v === '2') { s = last; go_(); } });
}
const AGO = [10, 15, 30, 60, 90, 120], POM = ['study', 'hw', 'read', 'hawza'];
/* الفترات: الأرقام كلها بكيفه، وتتم آخر أرقام اختارها. إذا المؤقت شغال: اللي طاف ينحفظ، والفترات تبدي من الحين */
export function pomSheet(c = S.timer?.c, {sub, v = []} = {}) {
  const T = S.timer, on = !!T?.pom, same = T && T.c === c, F = [['كم دقيقة دراسة؟', 1, 180], ['كم دقيقة راحة؟', 1, 60], ['كم فترة؟', 1, 20]], o = same ? {sub: sub || T.sub, n: T.n} : {sub};
  sheet(on ? 'غيّر الفترات' : `${L.cat(c).n} بفترات`, `<div class="sub" style="margin-bottom:6px;line-height:1.5">${on ? 'تبدي من الحين، واللي طاف محفوظ.' : 'أنبهك لما تخلص كل فترة، ولما تخلص الراحة.'}</div>${F.map((f, i) => `<label class="lb" for="pm${i}">${f[0]}</label><input id="pm${i}" class="in num" inputmode="numeric" maxlength="3" value="${v[i] || (on ? [T.pom.w, T.pom.r, T.pom.k] : S.set.pom)[i]}">`).join('')}<p class="bad" hidden style="font-weight:600;margin-top:10px"></p><button class="big" style="margin-top:14px">ابدا</button>${on ? '<button class="alt" id="px" style="margin-top:9px">كمّل بدون فترات</button>' : ''}`, b => {
    $('.big', b).onclick = () => { const A = F.map((f, i) => { const m = parseInt(latin($('#pm' + i, b).value), 10); return m >= f[1] && m <= f[2] ? m : null; }), x = A.indexOf(null); if (x >= 0) { const p = $('.bad', b); p.textContent = `${F[x][0]} اكتب رقم من ${F[x][1]} لين ${F[x][2]}`; p.hidden = false; return $('#pm' + x, b).focus(); } const undo = snap(); S.set.pom = A; begin(c, now(), {...o, pom: {w: A[0], r: A[1], k: A[2]}, undo}); };
    if (on) $('#px', b).onclick = () => begin(c, now(), o);
  });
}
/* «صارلي كذا وللحين مكمل»: يختار من متى، والمؤقت يكمل من هناك */
export function startSheet(c) {
  if (c === 'misc') return named(n => begin(c, now(), {n})); const n0 = L.cat(c).n; sheet(`${n0}، من متى؟`, `<div class="r" style="gap:12px;margin:4px 0 14px">${badge(c, 50)}<div class="fx"><b style="font-size:18px">للحين مكمل؟ قول من متى بديت</b><div class="sub">والمؤقت يكمل من هناك</div></div></div><button class="big" data-m="0">بديت الحين</button><span class="lb">ولا صارلي</span><div class="g3">${AGO.map(m => `<button class="alt" data-m="${m}">${span(m)}</button>`).join('')}</div><div class="g2" style="margin-top:9px"><button class="alt" data-m="x">مدة ثانية</button><button class="alt" data-m="t">أحدد الساعة</button></div>${POM.includes(c) ? `<button class="alt" data-m="p" style="margin-top:9px">بفترات، دراسة وراحة</button>` : ''}`, b => b.onclick = e => {
    const m = e.target.closest('[data-m]')?.dataset.m; if (m === undefined) return; if (m === 'p') return pomSheet(c); if (m === 'x') return numSheet('كم صارلك؟', v => begin(c, now() - v)); if (m !== 't') return begin(c, now() - +m);
    sheet('متى بديت؟', `<input class="in" type="time" value="${hhmm(now() - 60)}" aria-label="متى بديت" style="font-size:24px"><button class="big" style="margin-top:12px">ابدا من هالوقت</button>`, q => $('.big', q).onclick = () => { const v = toMin($('input', q).value); if (v === null) return; let s = today() * DAY + v; if (s > now()) s -= DAY; begin(c, s); });
  });
}
/* «أخرى»: يكتب شنو يسوي، أو بدون اسم */
export const named = (f, ok_ = 'ابدا') => sheet('شنو تسوي؟', `<div class="sub" style="margin-bottom:12px">اكتبه مثل ما تبي، ويطلع بيومك بهالاسم</div><input id="mn_" class="in" maxlength="40" aria-label="شنو تسوي" enterkeyhint="done"><button class="big" style="margin-top:12px">${ok_}</button><button class="alt" data-v="no" style="margin-top:9px">بدون اسم</button>`, b => { const i = $('#mn_', b), ok = () => { const v = i.value.trim(); v ? f(v) : i.focus(); }; $('.big', b).onclick = ok; i.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }; $('[data-v=no]', b).onclick = () => f(''); i.focus({preventScroll: true}); });
const drag = b => sortable($('.cx', b), {item: '[data-c]', id: x => x.dataset.c, hold: 380, ok: order});
export const pickSheet = (title = 'شنو تسوي الحين؟') => sheet(title, `<div class="sub" style="margin-bottom:12px">اختار، وبعدها قول من متى. وللترتيب اضغط مطوّل واسحب</div>${secChips('', 'data-c')}`, b => { drag(b); b.onclick = x => { const c = x.target.closest('[data-c]'); if (c) startSheet(c.dataset.c); }; });
/* ---------- الإيقاف المؤقت: اللي طاف ينحفظ، ولما يكمل يسأله شنو سوى بوقت الوقفة ---------- */
export function pause() {
  const t = S.timer; if (!t) return; const u = snap(), n = now(), left = t.end > n ? t.end - n : 0, d = (t.d || 0) + Math.max(0, n - t.s); stopAt(n); S.hold = {c: t.c, n: t.n || '', sub: t.sub, p: n, d, ...(left ? {left} : {}), ...(t.pom ? {pom: {...t.pom, o: L.pomAt(t, n).el}} : {})}; save(); toast(`وقف المؤقت، ${L.label(t)}`, 'تراجع', u);
}
export function resume() {
  const h = S.hold, u = snap(), n = now(); if (!h) return; const go_ = () => { S.hold = null; S.timer = {c: h.c, n: h.n, sub: h.sub, s: n, d: h.d, ...(h.left ? {end: n + h.left} : {}), ...(h.pom ? {pom: h.pom} : {})}; save(); popLayer(); toast(`كملت ${L.label(h)}`, 'تراجع', u); };
  /* الفاضي بس: إذا سجل شي وهو موقف، يتم مثل ما هو */
  const F = minus([h.p, n], union(L.clash(h.p, n).map(x => [x.s, x.e]))), m = F.reduce((a, [s, e]) => a + e - s, 0); if (m < 1) return go_();
  sheet(`شنو سويت ${m === 1 ? 'بهالدقيقة' : 'بهالـ' + span(m)}؟`, `<div class="sub" style="margin-bottom:12px">من <span class="num">${clock(h.p)}</span> لين <span class="num">${clock(n)}</span>، والمؤقت كان موقف</div>${secChips('', 'data-c')}<div class="two"><button data-v="same">كنت مكمل ${esc(L.label(h))}</button><button data-v="no">خله مجهول</button></div>`, b => b.onclick = x => {
    const c = x.target.closest('[data-c]')?.dataset.c, v = x.target.closest('[data-v]')?.dataset.v, put = (c, o = {}) => { addE(F.map(([s, e]) => ({s, e, c, n: '', k: 'l', ...o}))); go_(); }; if (c === 'misc') return named(n => put(c, {n}), 'احفظ'); if (c) put(c); if (v === 'same') { h.d += m; put(h.c, {n: h.n, sub: h.sub}); } if (v === 'no') go_(); });
}
/* وقت محدد: يوصله إشعار لما يخلص، والمؤقت يكمل لين يقول خلصت */
export function ringSheet() {
  const T = S.timer; if (!T) return toast(NO); const on = N.state() === 'on', set = m => { const u = snap(), end = now() + m; T.end = end; save(); popLayer(); toast(`أنبهك الساعة ${clock(end)}`, 'تراجع', u); };
  sheet('متى أنبهك؟', `<div class="sub" style="margin-bottom:12px">من الحين. لما يخلص الوقت أنبهك، والمؤقت يكمل لين تقول خلصت</div><div class="g3">${[15, 30, 45, 60, 90, 120].map(m => `<button class="alt" data-m="${m}">${span(m)}</button>`).join('')}</div><label class="lb" for="rm">ولا كم دقيقة؟</label><div class="r" style="gap:9px"><input id="rm" class="in num" inputmode="numeric" maxlength="3" placeholder="مثلاً 25" style="flex:1"><button class="big" id="rk" style="flex:1;width:auto">نبهني</button></div>${T.end ? '<button class="alt bad" id="rx" style="margin-top:9px">شيل التنبيه</button>' : ''}${on ? '' : `<button class="card r" data-go="#/alerts" style="margin-top:12px;padding:11px 14px;gap:11px;border-color:var(--opt)">${I('bell', 23, 'var(--acc)', 2.2)}<span class="fx"><b style="font-size:16.5px;display:block">الإشعارات مسكرة</b><span class="sub" style="font-size:14.5px">الحين أنبهك والبرنامج مفتوح بس. اضغط وشغّلها</span></span></button>`}`, b => {
    b.addEventListener('click', e => { const m = e.target.closest('[data-m]'); if (m) set(+m.dataset.m); }); $('#rk', b).onclick = () => { const v = parseInt($('#rm', b).value, 10); if (!(v > 0)) return $('#rm', b).focus(); set(v); }; if (T.end) $('#rx', b).onclick = () => { delete T.end; save(); popLayer(); };
  });
}
/* خلص الوقت والبرنامج مفتوح */
export function endSheet() {
  const T = S.timer; if (!T?.end) return; if (navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.([220, 120, 220]); const u = snap(); sheet(`خلص وقت ${L.label(T)}`, `<div class="r" style="gap:13px;margin:6px 0 14px">${badge(T.c, 52)}<div class="fx"><b style="font-size:20px">صارلك ${spanN(now() - T.s)}</b><div class="sub num" style="font-size:16px">من ${clock(T.s)} لين ${clock(T.end)}</div></div></div><div class="g1"><button class="big" data-v="stop">خلصت</button><div class="g2"><button class="alt" data-v="more">زيد ${span(S.set.more)}</button><button class="alt" data-v="x">زيد مدة ثانية</button></div><button class="alt" data-v="go">للحين مكمل، لا تنبهني</button></div>`, b => b.onclick = e => { const v = e.target.closest('[data-v]')?.dataset.v; if (!v || !S.timer) return; if (v === 'stop') { const q = stopAt(S.timer.end); popLayer(); return toast('انحفظ ' + span(q), 'تراجع', u); } if (v === 'x') return numSheet('كم تزيد؟', m => { if (S.timer) { S.timer.end = now() + m; save(); toast('أنبهك الساعة ' + clock(S.timer.end)); } popLayer(); }); if (v === 'more') S.timer.end = now() + S.set.more; if (v === 'go') delete S.timer.end; save(); popLayer(); });
}
/* «خلصت» من البطاقة أو الشريط */
export function stopNow() {
  if (S.hold && !S.timer) { const u = snap(), h = S.hold; S.hold = null; save(); return toast(`${L.label(h)}، ${h.d ? span(h.d) : 'أقل من دقيقة'}`, 'تراجع', u); }
  const e = L.current(); if (!e || L.auto(e)) return; const u = snap(), n = now(); if (e.k === 't') { if (n - e.s >= L.timerMax(e.c) && !S.timer.end) return nowSheet(); const q = stopAt(n); return toast(q ? `${L.cat(e.c).n}، انحفظ ${span(q)}` : 'أقل من دقيقة، ما انحفظ', 'تراجع', u); }
  if (n - e.s < 1) L.drop(e); else L.change(e, {e: n}); toast('تم', 'تراجع', u);
}
export function swap() { const e = L.current(); if (e && e.k !== 't' && !L.auto(e)) { /* موعد وقته الحين: يوقف عند الحين وبعدها يبدي غيره */ return sheet('تبدل بشنو؟', secChips('', 'data-c'), b => { drag(b); b.onclick = x => { const c = x.target.closest('[data-c]'); if (!c) return; const go_ = nm => { const u = snap(), n = now(); if (n - e.s < 1) L.drop(e); else L.change(e, {e: n}); begin(c.dataset.c, n, {n: nm, undo: u}); }; c.dataset.c === 'misc' ? named(go_) : go_(''); }; }); } pickSheet('تبدل بشنو؟'); }
export function nowSheet() {
  const e = L.current(); if (!e || L.auto(e)) return pickSheet();
  const t = e.id === 'timer', long = t && now() - e.s >= L.timerMax(e.c) && !(S.timer.end > now());
  sheet(L.label(e), `<div class="r" style="gap:13px;margin:6px 0 14px">${badge(e.c, 52)}<div class="fx"><b style="font-size:20px">${t ? 'صارلك ' + spanN(now() - e.s + (S.timer.d || 0)) : 'باقي ' + spanN(e.e - now())}</b><div class="sub num" style="font-size:16px">${t ? 'بديت ' + clockP(e.s) : 'من ' + clock(e.s) + ' لين ' + clock(e.e)}</div></div></div>${long ? `<div class="sub" style="margin-bottom:10px">المؤقت شغال من زمان. متى خلصت؟</div>` : ''}<div class="g1"><button class="big" data-v="stop">${t ? 'خلصت الحين' : 'خلصت بدري'}</button>${t ? `<button class="alt" data-v="at">خلصت قبل</button>${long ? '<button class="alt" data-v="still">للحين شغال</button>' : ''}<button class="alt" data-v="from">غيّر متى بديت</button><button class="alt bad" data-v="del">امسح المؤقت</button>` : `<div class="g2"><button class="alt" data-v="plus">زيد ربع ساعة</button><button class="alt" data-v="x">زيد مدة ثانية</button></div><button class="alt" data-v="edit">عدّل</button>`}</div>`, b => b.onclick = x => {
    const v = x.target.closest('[data-v]')?.dataset.v; if (!v) return; const undo = snap(), n = now(); if (v === 'edit') return editItem(e, dayOf(e.s));
    if (v === 'at') return sheet('متى خلصت؟', `<input class="in" type="time" value="${hhmm(Math.min(n, e.s + 60))}" aria-label="متى خلصت"><button class="big" style="margin-top:12px">احفظ</button>`, q => $('.big', q).onclick = () => { let m = toMin($('input', q).value); if (m === null) return; let z = dayOf(e.s) * DAY + m; if (z <= e.s) z += DAY; if (z > n) return toast('هالوقت للحين ما وصل'); stopAt(z); popLayer(); toast('انحفظ ' + span(z - e.s), 'تراجع', undo); });
    if (v === 'from') return sheet('متى بديت؟', `<input class="in" type="time" value="${hhmm(e.s)}" aria-label="متى بديت"><button class="big" style="margin-top:12px">احفظ</button>`, q => $('.big', q).onclick = () => { const m = toMin($('input', q).value); if (m === null) return; let s = today() * DAY + m; if (s > n) s -= DAY; const T = S.timer; S.timer = null; begin(T.c, s, {sub: T.sub, n: T.n, end: T.end, pom: T.pom, undo}); if (T.d && S.timer) { S.timer.d = T.d; save(); } });
    if (v === 'stop') { if (t) { const q = stopAt(n); popLayer(); return toast(q ? 'انحفظ ' + span(q) : 'أقل من دقيقة، ما انحفظ', 'تراجع', undo); } if (n - e.s < 1) L.drop(e); else L.change(e, {e: n}); }
    if (v === 'x') return numSheet('كم تزيد؟', m => { L.change(e, {e: e.e + m}); popLayer(); toast('تم', 'تراجع', undo); }); if (v === 'plus') L.change(e, {e: e.e + 15}); if (v === 'still') { S.seen.timer = S.timer.s + ':' + Math.floor((n - S.timer.s) / 60); save(); } if (v === 'del') { S.timer = null; save(); } popLayer(); if (v !== 'still') toast('تم', 'تراجع', undo);
  });
}
export function stopAt(z) { const t = S.timer; if (!t) return 0; const P_ = L.parts(t, z); S.timer = null; const d = z - t.s; if (d >= 1) { for (const x of L.clash(t.s, z)) L.carve(x, t.s, z); addE(P_.map(([s, e, x]) => x ? {s, e, c: 'rest', n: '', k: 'l'} : {s, e, c: t.c, n: t.n || '', sub: t.sub, k: 'l'})); } save(); return d >= 1 ? P_.reduce((m, [s, e, x]) => m + (x ? 0 : e - s), 0) : 0; }

/* ---------- يومي كله ---------- */
export function dayPage(el, arg) {
  const t = today(), d = arg ? fromIso(arg) : t, body = tline(d), H = S.hw.filter(x => x.due === iso(d)), X = S.exams.filter(x => x.date === iso(d) && !x.time), ar = (k, n, w) => `<button data-go="#/day/${iso(d + k)}" aria-label="${w}" style="padding:10px 12px">${I(n, 22, 'currentColor', 2.6)}</button>`;
  el.innerHTML = `${inner(stars())}<div class="pg"><div class="r sb">${top(near(d) === dayText(d) ? dayText(d) : near(d), near(d) === dayText(d) ? '' : dayText(d), 1)}<span class="r" style="padding-top:max(22px,calc(var(--sat) + 4px))">${ar(-1, 'back', 'اليوم اللي قبله')}${ar(1, 'left', 'اليوم اللي بعده')}</span></div>
  <div class="r" style="gap:9px"><button class="big" data-act="add" data-day="${d}" style="flex:1;font-size:17px;padding:12px">ضيف موعد</button>${d === t ? '<button class="alt card" data-act="re" style="flex:1;width:auto">رتب يومي</button>' : ''}</div>
  ${L.offOn(d) ? `<button class="card r" data-go="#/subs" style="padding:10px 14px;gap:12px">${badge('day', 38)}<div class="fx"><b class="ell" style="display:block">${esc(L.offOn(d).n)}</b><div class="sub">عطلة، ما فيه محاضرات</div></div></button>` : ''}${X.map(x => `<button class="card r" data-go="#/exam/${x.id}" style="padding:10px 14px;gap:12px">${badge('exam', 38)}<b class="fx">امتحان ${esc(x.n)}</b></button>`).join('')}${body || `<div class="card" style="padding:20px 16px;text-align:center;font-weight:600">يومك فاضي. ضيف موعد، أو قوله بالمايك.</div>`}${H.length ? `<div class="card" style="padding:10px 16px"><b>واجبات هاليوم</b>${H.map(h => `<div class="r" style="gap:9px;padding:6px 0">${I(h.done ? 'ok' : 'hw', 20, 'var(--acc)')}<span>${esc(h.n)}</span></div>`).join('')}</div>` : ''}${hint(d >= t ? 'قول: بدرس من أربع لين خمس' : 'قول: أمس درست من خمس لين سبع')}</div>`;
}
/* أول ما تنفتح صفحة اليوم كله، تنزل بروحها لين الحين */
export const toNow = el => { const n = $('#nl', el); if (n) el.scrollTop = Math.max(0, n.offsetTop + (n.offsetParent === el ? 0 : n.offsetParent?.offsetTop || 0) - el.clientHeight * .36); };

/* ---------- رتب يومي: يعرض قبل ما يثبت ---------- */
export function reSheet(miss = null) {
  const old = L.passed(), pick = new Set(miss || []); if (old.length && miss === null) return sheet('شنو ما صار اليوم؟', `<div class="sub" style="margin-bottom:10px">اختار اللي فاتك، وأحطه بالباجي من يومك</div><div class="g1">${old.map(x => opt(L.label(x), 'كان ' + clock(x.s) + '، ' + span(x.e - x.s), 0, 1, `data-m="${x.id}"`)).join('')}</div><button class="big" style="margin-top:12px">كمّل</button>`, b => { b.onclick = e => { const o = e.target.closest('[data-m]'); if (o) { const on = !pick.has(o.dataset.m); on ? pick.add(o.dataset.m) : pick.delete(o.dataset.m); o.classList.toggle('on', on); o.setAttribute('aria-checked', on); $('.k', o).innerHTML = on ? I('ok', 15, 'var(--aink)', 3.4) : ''; } else if (e.target.closest('.big')) reSheet([...pick]); }; });
  const R = L.rearrange(now(), [...pick]);
  if (!R.length) return sheet('رتب يومي', '<p style="font-size:18px;font-weight:600;padding:8px 0 14px">يومك مرتب، ما في شي يحتاج يتغير.</p><button class="big" data-x>زين</button>');
  sheet('رتب يومي', `<div class="sub" style="margin-bottom:8px">الصلاة والمحاضرات والامتحانات تتم بمكانها. شوف قبل ما أثبته:</div><div>${R.map(o => `<div class="line">${badge(o.x.c, 40)}<div class="fx"><b class="ell" style="display:block">${esc(L.label(o.x))}</b><div class="sub num">كان ${clock(o.x.s)}</div></div><b class="num" style="font-size:18px;color:var(--acc)">${o.tom ? 'باجر ' : ''}${clock(o.s)}</b></div>`).join('')}</div><button class="big" style="margin-top:12px">ثبّته</button><button class="alt" data-x style="margin-top:9px">خله مثل ما هو</button>`, b => $('.big', b).onclick = () => { const u = snap(); for (const o of R) L.change(o.x, {s: o.s, e: o.e}); popLayer(); toast('ترتب يومك', 'تراجع', u); });
}

/* ---------- عبّي المجهول ---------- */
export function fillPage(el) {
  const t = today(), n = now(), G = []; for (const d of [t, t - 1]) for (const g of L.gaps(d * DAY, Math.min((d + 1) * DAY, n)).reverse()) G.push(g); G.sort((a, b) => (b[1] - b[0]) - (a[1] - a[0])); const D = M.dama(iso(t)), all = G.reduce((s, g) => s + g[1] - g[0], 0);
  el.innerHTML = `${inner(stars())}<div class="pg">${top('عبّي الوقت المجهول', G.length ? spanN(all) + ' ما ندري وين راحت' : 'كل دقيقة معروفة', 1)}${G.length ? G.slice(0, 12).map(([s, e], i) => `<div class="card ask" ${i ? '' : 'id="g0"'}><b>من <span class="num">${clock(s)}</span> لين <span class="num">${clock(e)}</span>${dayOf(s) === t ? '' : '، أمس'}</b><div class="sub" style="margin:-8px 0 10px">${spanN(e - s)}. شنو كنت تسوي؟</div>${i < 3 && e - s >= 15 ? secChips('', `data-g="${s},${e}" data-c`) : `<button class="alt" data-gap="${s},${e}">عبّيها</button>`}${i < 3 && e - s > 60 ? `<button class="alt" data-gap="${s},${e}" style="margin-top:10px;font-size:16px;padding:8px">أكثر من شي</button>` : ''}</div>`).join('') : `<div class="card" style="padding:26px 16px;text-align:center">${I('ok', 44, 'var(--acc)', 2.6).replace('<svg', '<svg style="margin:0 auto 10px"')}<b style="font-size:20px">ما في وقت ضايع</b><div class="sub">كل يومك مكتوب</div></div>`}${D ? `<div class="card r" style="padding:12px 16px;gap:10px">${I('dama', 22, col('dama'), 2.2)}<span>لعبت داما اليوم ${mins(D)}</span></div>` : ''}${hint('قول: من ثلاث لين أربع كنت مع أهلي')}</div>`;
  S.seen.night = iso(t);
}
